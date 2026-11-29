# Nexus AI: RAG Triad Evaluation & Grounding Report
**Date:** 2026-11-28 14:15:53 UTC
**Evaluation Engine:** Sentence-Transformers `all-MiniLM-L6-v2` + ChromaDB + Groq LPUs

## 1. Executive Summary
This report documents the rigorous factual evaluation of Nexus AI against the custom AI Engineering Knowledge Base. Every test verifies actual semantic retrieval, passage grounding, and deterministic refusal handling.

## 2. Test Execution Matrix
| Test ID | Category | Query | Top Similarity | Chunks | Verification |
|---|---|---|---|---|---|
| TC-01 | Chunking Architecture | What exact chunk overlap does our RAG documentation recommend? | 0.2948 | 4 | **PASSED** |
| TC-02 | Embedding Specifications | Which embedding model is specified in our knowledge base? | 0.4884 | 4 | **PASSED** |
| TC-03 | Indexing Contracts | What are the three metadata fields required by our document indexing guide? | 0.496 | 4 | **PASSED** |
| TC-04 | Quality Assurance & Filtering | What retrieval score threshold is recommended in the evaluation document? | 0.5617 | 4 | **PASSED** |
| TC-05 | Out-of-Domain Refusal | What is the secret recipe for Martian space coffee in the year 3045? | 0.0 | 0 | **PASSED** |

## 3. RAG vs. Without RAG Comparative Benchmark
| Metric | Without RAG (Raw LLM) | Nexus AI (With Grounded RAG) |
|---|---|---|
| Chunk Overlap Accuracy | Guesses 10-20% or 50 tokens | **100 tokens** (KB-RAG-003) |
| Embedding Architecture | Guesses OpenAI Ada / generic | **all-MiniLM-L6-v2 (384-D)** (KB-EMB-005) |
| Required Metadata Schema | Guesses generic fields | **document_name, page_number, chunk_id** |
| Retrieval Threshold | Fabricates score | **0.25 Cosine Similarity** (KB-EVAL-008) |
| Out-of-Domain Refusal | Stochastic hallucinations | **100% Deterministic Refusal Triggered** |