# AI Engineering Knowledge Base: Document 03

## Document Title: Retrieval-Augmented Generation (RAG) Architecture
**Document ID:** KB-RAG-003  
**Category:** Knowledge Retrieval & Grounding  
**Author:** Nexus AI Architecture Group  
**Target Release:** 2026 Enterprise Edition  

---

### 1. End-to-End RAG Lifecycle

Retrieval-Augmented Generation combines an information retrieval subsystem with an autoregressive language model. By injecting verified, time-current documents directly into the LLM's dynamic context window, RAG solves both knowledge obsolescence and hallucination.

The Nexus AI RAG lifecycle operates across two interconnected phases:

```
[Ingestion Pipeline]
Raw PDF Documents -> Text Extraction (PyMuPDF) -> Semantic Chunking (600 tokens) -> 
Overlap Window (100 tokens) -> Embedding Model (all-MiniLM-L6-v2) -> ChromaDB Vector Store

[Query & Inference Pipeline]
User Query -> Query Embedding -> Dense Vector Search (Top-k=4) -> 
Threshold Filter (Score >= 0.35) -> Context Assembly -> Grounded LLM Prompt -> Answer + Citations
```

---

### 2. Ingestion Pipeline & Chunking Specifications

Document ingestion requires transforming unstructured binary files (PDFs, Markdown) into structured vector representations.

#### PyMuPDF Extraction
Documents are processed using PyMuPDF (`fitz`), preserving text streams, paragraph delimiters, and page numbers. PyMuPDF guarantees high extraction speed (sub-50ms per page) with robust handling of font encodings and multi-column layouts.

#### Mandatory Chunking Parameters
Chunk granularity is the single most decisive factor in RAG accuracy:
- **Target Chunk Size:** Our RAG documentation specifies a chunk size of **600 tokens** (approx. 2,400 characters). Chunks below 300 tokens lack sufficient semantic context, while chunks exceeding 1,000 tokens introduce semantic dilution and consume excessive prompt budget.
- **Recommended Chunk Overlap:** Our RAG documentation explicitly recommends an overlap of **100 tokens** between adjacent chunks. This prevents splitting key definitions, equations, or code listings across chunk boundaries.
- **Splitting Strategy:** Recursive character splitting using hierarchical separators: `["\n\n", "\n", " ", ""]`, respecting natural paragraph and sentence boundaries.

---

### 3. Mandatory Document Metadata Schema

Every indexed chunk stored in the vector database MUST preserve three mandatory metadata fields:
1. `document_name`: The canonical filename of the source document (e.g., `03_retrieval_augmented_generation.pdf`).
2. `page_number`: The 1-indexed page number from which the chunk was extracted.
3. `chunk_id`: A unique deterministic identifier formatted as `<document_name>_p<page>_c<index>`.

Optional tracking fields include `char_count`, `token_count`, and `created_at`. Omitting any of the three mandatory metadata fields violates the Nexus AI indexing contract and prevents accurate citation generation.

---

### 4. Dense Retrieval and Context Conditioning

When a user submits a query:
1. The query text is transformed into a dense embedding vector using the identical embedding model employed during ingestion.
2. ChromaDB performs approximate nearest neighbor (ANN) search using cosine distance.
3. Chunks meeting the similarity threshold (minimum cosine similarity of **0.35**) are selected up to `top_k = 4`.
4. The retrieved chunks are formatted with clear provenance headers and injected into the prompt payload.
5. The LLM generates the response, explicitly citing the source document and page number for every factual claim.
