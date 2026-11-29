"""
AI-2 Internship Requirement Verification Test: Prompt Engineering Exercises.
Verifies the three mandatory exercises:
1. Zero-shot vs Few-shot sentiment classification comparison
2. Chain-of-thought mathematical reasoning on multi-step problems
3. Structured JSON extraction into a Pydantic schema with missing-value handling
"""

import pytest
import sys
from pathlib import Path

backend_dir = Path(__file__).resolve().parent.parent
if str(backend_dir) not in sys.path:
    sys.path.insert(0, str(backend_dir))

from app.prompts.exercises import (
    run_sentiment_exercise,
    run_math_exercise,
    run_json_extraction_exercise
)

def test_ai2_exercise1_sentiment_classification():
    """
    Exercise 1: Compares Zero-shot vs Few-shot sentiment on sarcastic/nuanced input.
    Verifies output formatting, labels, and analytical comparison.
    """
    test_input = "The system crashed 5 times during our demo, but hey, at least the error screen has nice glowing purple borders!"
    result = run_sentiment_exercise(test_input)

    assert result.input_text == test_input
    assert result.zero_shot.label in ["POSITIVE", "NEGATIVE", "NEUTRAL"]
    assert result.few_shot.label in ["POSITIVE", "NEGATIVE", "NEUTRAL"]
    # Sarcastic text with few-shot exemplars should be resolved as NEGATIVE
    assert result.few_shot.label == "NEGATIVE"
    assert result.few_shot.confidence_score >= 0.80
    assert "Comparative Analysis:" in result.analysis

def test_ai2_exercise2_chain_of_thought_math():
    """
    Exercise 2: Multi-step capacity and cost calculation using Chain-of-Thought.
    Verifies that intermediate reasoning steps are explicitly provided.
    """
    problem = (
        "Our RAG application processes 50,000 queries per day. Each query averages 800 prompt tokens and 200 completion tokens. "
        "Groq charges $0.05 per 1M input tokens and $0.08 per 1M output tokens. ChromaDB hosting costs $40/month. "
        "What is the total monthly operating expense assuming a 30.5-day month?"
    )
    result = run_math_exercise(problem)

    assert result.problem == problem
    assert len(result.chain_of_thought_steps) >= 4
    # Check that calculation steps address input tokens, output tokens, and monthly total
    cot_text = " ".join(result.chain_of_thought_steps)
    assert "input" in cot_text.lower()
    assert "output" in cot_text.lower()
    assert result.final_verified_answer != ""
    assert "chain-of-thought" in result.comparison.lower()

def test_ai2_exercise3_structured_json_extraction():
    """
    Exercise 3: Extracts structured data from unstructured text into a Pydantic schema,
    verifying field validation and missing-value reporting.
    """
    unstructured_text = (
        "Nexus AI Core Systems deployed ChromaDB and FastAPI to production with a 100 token overlap. "
        "Vector retrieval recall reached 99.2% on benchmark queries."
    )
    result = run_json_extraction_exercise(unstructured_text)

    assert result.raw_input == unstructured_text
    assert "VALID" in result.validation_status or "Pydantic" in result.validation_status
    assert "ChromaDB" in result.structured_data.technologies_mentioned or "FastAPI" in result.structured_data.technologies_mentioned
    # Audit missing fields list
    assert isinstance(result.missing_fields, list)
