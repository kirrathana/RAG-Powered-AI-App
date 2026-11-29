# AI Engineering Knowledge Base: Document 05

## Document Title: Text Embeddings and Similarity Search
**Document ID:** KB-EMB-005  
**Category:** Representation Learning & Embeddings  
**Author:** Nexus AI Machine Learning Team  
**Target Release:** 2026 Enterprise Edition  

---

### 1. Representation Learning & Sentence Embeddings

Text embeddings map natural language sequences into continuous, fixed-dimensional vector spaces \(\mathbf{e} \in \mathbb{R}^d\), such that semantically similar sentences are positioned closely together as measured by angular distance or inner product.

#### The Sentence-BERT (SBERT) Framework
Standard BERT models output token-level contextual representations. To generate a single pooling vector for an entire sentence, Sentence-BERT introduces a siamese neural network architecture fine-tuned with triplet loss and cosine similarity loss objectives.

---

### 2. The Nexus AI Standard Embedding Model: all-MiniLM-L6-v2

In the Nexus AI production architecture, the primary specified embedding model is:
**`all-MiniLM-L6-v2`** (from the HuggingFace Sentence Transformers library).

#### Architectural Specifications:
- **Model Name:** `sentence-transformers/all-MiniLM-L6-v2`
- **Output Dimensionality:** **384 dimensions** (\(d = 384\))
- **Max Sequence Length:** 256 wordpiece tokens (handles up to 512 with truncation)
- **Parameter Count:** 22.7 Million parameters
- **Underlying Backbone:** MiniLM 6-layer architecture distilled from BERT/RoBERTa
- **Pretraining Dataset:** Over 1 Billion sentence pairs across diverse web, technical, and conversational corpora
- **Normalization:** Vectors produced by `all-MiniLM-L6-v2` in our pipeline are \(L_2\)-normalized to unit length (\(\|\mathbf{u}\|_2 = 1\)), which simplifies cosine similarity computation to a direct dot product.

---

### 3. Mathematical Similarity Metrics

Given two \(L_2\)-normalized embedding vectors \(\mathbf{u}, \mathbf{v} \in \mathbb{R}^{384}\):

#### 1. Cosine Similarity
Measures the cosine of the angle between two non-zero vectors:
\[
\text{CosineSim}(\mathbf{u}, \mathbf{v}) = \frac{\mathbf{u} \cdot \mathbf{v}}{\|\mathbf{u}\|_2 \|\mathbf{v}\|_2} = \sum_{i=1}^{384} u_i v_i \quad (\text{for unit-norm vectors})
\]
Values range from \(-1.0\) (opposite) to \(+1.0\) (identical). In Nexus AI RAG retrieval, similarity scores typically span \([0.20, 0.90]\).

#### 2. Euclidean Distance (L2)
Measures the straight-line geometric distance between two vector coordinates:
\[
D_{L2}(\mathbf{u}, \mathbf{v}) = \sqrt{\sum_{i=1}^{384} (u_i - v_i)^2} = \sqrt{2 - 2 \cdot (\mathbf{u} \cdot \mathbf{v})}
\]
ChromaDB internally maps cosine space to cosine distance: \(D_{\text{cosine}} = 1 - \text{CosineSim}\).

#### 3. Inner / Dot Product
For unit-normalized vectors, the inner product is mathematically identical to cosine similarity:
\[
\langle \mathbf{u}, \mathbf{v} \rangle = \sum_{i=1}^{384} u_i v_i
\]
Because dot product avoids square roots, it delivers the fastest retrieval throughput in high-QPS production environments.
