# AI Engineering Knowledge Base: Document 07

## Document Title: LLM API Integration & Conversational Memory
**Document ID:** KB-API-007  
**Category:** API Integration & Cloud Inference  
**Author:** Nexus AI Cloud Integration Group  
**Target Release:** 2026 Enterprise Edition  

---

### 1. Groq Cloud LPU Inference Acceleration

Nexus AI integrates the **Groq API** as its primary LLM inference engine. Groq utilizes custom Language Processing Units (LPUs) designed specifically for tensor streaming and deterministic matrix multiplication.

#### Key Advantages of Groq Integration:
- **Ultra-Low Latency:** Inference speeds exceeding 300 to 500 tokens per second on open-weights foundation models, delivering instantaneous conversational experiences.
- **Configurable Model Architecture:** Default model configured to `openai/gpt-oss-20b` or `llama-3.3-70b-versatile`, with seamless fallback to `llama-3.1-8b-instant` through environment variables (`GROQ_MODEL`).
- **OpenAI-Compatible Wire Protocol:** Utilizes the standardized Chat Completions endpoint structure with complete parameter control (`temperature`, `max_tokens`, `top_p`, `stream`).

---

### 2. Conversational Memory and Context Window Management

While human conversations can span dozens of turns, LLM context windows must be judiciously managed to prevent context overflow, latency spikes, and attention degradation.

#### Sliding-Window Memory Strategy
Nexus AI enforces a **sliding-window conversational memory** policy:
- **Configured Window Depth:** A maximum window of **6 recent messages** (equivalent to the last 3 user-assistant conversational turns) is retrieved and formatted into the LLM prompt payload.
- **Older Turn Truncation:** Messages older than the 6-message threshold are retained in the SQLite database for user history review, but pruned from the active prompt payload to keep latency and token costs bounded.
- **System Prompt Preservation:** The engineered system instructions and the dynamically retrieved RAG document chunks are **never** truncated; they remain pinned at the highest priority in the prompt hierarchy.

#### API Error and Timeout Handling
To achieve high availability, the Nexus AI Groq integration implements:
- Exponential backoff with jitter for HTTP `429 Too Many Requests` (rate limits).
- Request timeout protection set to **45 seconds** (`GROQ_TIMEOUT_SECONDS`).
- Graceful error messaging: In the event of API downtime or invalid authentication, the client receives a safe, actionable error message without exposing private API keys or internal stack traces.
