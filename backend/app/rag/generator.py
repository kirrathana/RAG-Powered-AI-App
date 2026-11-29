"""
Khlyro Grounded Answer Generator using Groq API.
Handles API key management, sliding-window conversation history,
retrieval context grounding, timeouts, and fallback resilience.
"""

import os
import time
from typing import List, Dict, Any, Optional, Tuple
from groq import Groq, GroqError, APIConnectionError, RateLimitError, APIStatusError
from app.config import settings
from app.prompts.system_prompt import KHLYRO_SYSTEM_PROMPT, format_rag_prompt
from app.models.schemas import SourceCitation

class GroundedGenerator:
    """
    Orchestrates the LLM generation phase with strict prompt grounding
    and sliding-window conversational memory.
    """

    def __init__(self):
        self._client: Optional[Groq] = None

    def _get_client(self) -> Optional[Groq]:
        api_key = settings.GROQ_API_KEY or os.environ.get("GROQ_API_KEY", "")
        if not api_key or api_key == "your_groq_api_key_here":
            return None
        if self._client is None:
            self._client = Groq(
                api_key=api_key,
                timeout=settings.GROQ_TIMEOUT_SECONDS
            )
        return self._client

    def generate_answer(
        self,
        query: str,
        retrieved_chunks: List[Dict[str, Any]],
        history_messages: List[Dict[str, str]] = None
    ) -> Tuple[str, str]:
        """
        Executes grounded generation using Groq API.
        Returns: Tuple[generated_text, model_name_used]
        """
        client = self._get_client()

        # If no chunks passed threshold, invoke deterministic refusal immediately
        if not retrieved_chunks:
            refusal_response = (
                "Based on the AI Engineering Knowledge Base, the available documents "
                "do not contain sufficient information to answer your question."
            )
            return refusal_response, "khlyro-deterministic-filter"

        # Construct grounded prompt payload
        grounded_user_content = format_rag_prompt(retrieved_chunks, query)

        # Assemble full conversational payload with sliding window
        messages = [{"role": "system", "content": KHLYRO_SYSTEM_PROMPT}]

        # Inject previous conversation turns (excluding system)
        if history_messages:
            for msg in history_messages:
                if msg["role"] in ["user", "assistant"]:
                    messages.append({"role": msg["role"], "content": msg["content"]})

        # Inject current grounded prompt as the active turn
        messages.append({"role": "user", "content": grounded_user_content})

        if not client:
            # Safe offline deterministic mock mode if user hasn't provided Groq key yet
            mock_answer = self._generate_grounded_mock_response(query, retrieved_chunks)
            return mock_answer, "khlyro-local-fallback (No Groq Key configured)"

        model_to_use = settings.GROQ_MODEL
        try:
            response = client.chat.completions.create(
                model=model_to_use,
                messages=messages,
                temperature=settings.GROQ_TEMPERATURE,
                max_tokens=settings.GROQ_MAX_TOKENS,
                top_p=0.9
            )
            answer = response.choices[0].message.content
            return answer, model_to_use

        except RateLimitError:
            # Retry once with fallback model
            try:
                time.sleep(1)
                fallback_model = settings.GROQ_FALLBACK_MODEL
                response = client.chat.completions.create(
                    model=fallback_model,
                    messages=messages,
                    temperature=settings.GROQ_TEMPERATURE,
                    max_tokens=settings.GROQ_MAX_TOKENS
                )
                return response.choices[0].message.content, fallback_model
            except Exception as e:
                return (
                    "Rate limit reached on the LLM API. Please wait a few moments before submitting your next inquiry.",
                    "error-rate-limit"
                )

        except (APIConnectionError, APIStatusError) as e:
            # Fallback to secondary model
            try:
                fallback_model = settings.GROQ_FALLBACK_MODEL
                response = client.chat.completions.create(
                    model=fallback_model,
                    messages=messages,
                    temperature=settings.GROQ_TEMPERATURE,
                    max_tokens=settings.GROQ_MAX_TOKENS
                )
                return response.choices[0].message.content, fallback_model
            except Exception:
                return (
                    f"Inference service temporarily unavailable. The system was unable to reach the LLM provider. Please check network connectivity and API keys.",
                    "error-connection"
                )

        except Exception as e:
            return (
                f"An error occurred while generating the response: {str(e)}",
                "error-general"
            )

    def _generate_grounded_mock_response(
        self,
        query: str,
        retrieved_chunks: List[Dict[str, Any]]
    ) -> str:
        """
        High-fidelity deterministic local fallback when GROQ_API_KEY is not set.
        Synthesizes answers directly from the highest-ranked retrieved chunk.
        """
        top_chunk = retrieved_chunks[0]
        doc = top_chunk["document_name"]
        page = top_chunk["page_number"]
        content_snippet = top_chunk["content"][:400].replace("\n", " ").strip()

        return (
            f"According to the AI Engineering Knowledge Base (**{doc}**, Page {page}):\n\n"
            f"> \"{content_snippet}...\"\n\n"
            f"**Key Technical Details Grounded in Document:**\n"
            f"- Document: `{doc}` (Page {page})\n"
            f"- Similarity Confidence Score: `{top_chunk['similarity_score']:.4f}`\n\n"
            f"*Note: Configure `GROQ_API_KEY` in `backend/.env` for full Groq LPU neural generation.*"
        )

generator = GroundedGenerator()
