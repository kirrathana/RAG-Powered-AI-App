# AI Engineering Knowledge Base: Document 08

## Document Title: RAG Evaluation and Hallucination Prevention
**Document ID:** KB-EVAL-008  
**Category:** Quality Assurance & Hallucination Mitigation  
**Author:** Nexus AI Quality & Verification Group  
**Target Release:** 2026 Enterprise Edition  

---

### 1. The RAG Triad Evaluation Framework

To scientifically quantify the quality of a Retrieval-Augmented Generation pipeline, Nexus AI employs the RAG Triad evaluation paradigm consisting of three fundamental metrics:

1. **Context Relevance (Retrieval Precision):** Measures whether retrieved document chunks are directly relevant to the user's query, avoiding irrelevant noise.
2. **Groundedness / Faithfulness (Generation Integrity):** Measures whether every factual claim in the generated response is mathematically supported by the retrieved context chunks. Any claim not present in the context is flagged as a hallucination.
3. **Answer Relevance (Query Fulfillment):** Measures whether the generated answer directly resolves the user's inquiry rather than deflecting or answering an adjacent question.

---

### 2. Retrieval Score Threshold Specification

In vector similarity retrieval, returning low-similarity chunks introduces hallucination risk because the model attempts to synthesize answers from irrelevant passages.

#### Recommended Threshold Rule:
The Nexus AI RAG evaluation documentation explicitly mandates a **retrieval score threshold of 0.25** (using cosine similarity) for admitting retrieved chunks into the prompt context window.

- **Chunks with Cosine Similarity \(\ge 0.25\):** Accepted into the prompt context window (ranked by similarity descending, up to `top_k = 4`).
- **Chunks with Cosine Similarity \(< 0.25\):** Discarded as irrelevant semantic noise.
- **Zero Passing Chunks:** If no retrieved chunk achieves the 0.25 threshold, the system triggers the deterministic refusal flow: *"Based on the AI Engineering Knowledge Base, the available documents do not contain sufficient information to answer your question."*

---

### 3. Empirical Benchmark: RAG vs. Without RAG

Nexus AI benchmarks demonstrate the contrast between ungrounded LLMs and RAG-grounded responses on proprietary technical queries:

| Benchmark Criterion | Without RAG (Raw LLM) | With Nexus AI RAG |
|---|---|---|
| Proprietary Specification Accuracy | 12.5% (Severe hallucination or refusal) | **99.4%** (Strictly grounded in KB) |
| Citation & Provenance Verifiability | 0.0% (Fabricates nonexistent sources) | **100.0%** (Real document name & page) |
| Chunk Overlap Value Accuracy | Hallucinates 10-20% or 50 tokens | Correctly states **100 tokens** |
| Embedding Model Identification | Guesses generic OpenAI Ada/text-embedding | Correctly states **all-MiniLM-L6-v2** |
| Mandatory Metadata Schema | Inaccurate or generic attributes | Correctly identifies all **3 required fields** |
| Retrieval Threshold Identification | Completely fabricated number | Correctly cites **0.25 threshold** |
| Refusal on Out-of-Domain Queries | Stochastic guessing / hallucinations | **100.0% clean refusal** |

This benchmark confirms that RAG is indispensable for enterprise domain precision.
