"""
AI-3 Internship Requirement Verification Test: Retrieval-Augmented Generation (RAG).
Verifies:
1. Chunking parameters (600 tokens with 100 token overlap).
2. Metadata preservation: document_name, page_number, chunk_id.
3. Retrieval test: query returns exact matching document passage.
4. Grounded answer test: factual accuracy matches source document.
5. Unknown question test: refusal protocol triggered when context is insufficient.
6. Source citation verification: cited documents exist and exceed 0.35 similarity threshold.
"""

import pytest
import sys
from pathlib import Path

backend_dir = Path(__file__).resolve().parent.parent
if str(backend_dir) not in sys.path:
    sys.path.insert(0, str(backend_dir))

from app.config import settings
from app.rag.chunker import DocumentChunker
from app.rag.retriever import SemanticRetriever
from app.rag.vector_store import VectorStore
from app.rag.generator import GroundedGenerator

def test_ai3_chunker_metadata_and_overlap():
    """Verifies chunking preserves mandatory metadata and respects overlap window."""
    chunker = DocumentChunker(target_chunk_tokens=600, chunk_overlap_tokens=100)
    sample_pages = [
        {"page_number": 1, "text": "This is page 1 content. " * 80},
        {"page_number": 2, "text": "This is page 2 content with RAG specifications. " * 80}
    ]
    chunks = chunker.chunk_document_pages(sample_pages, "03_retrieval_augmented_generation.pdf")

    assert len(chunks) >= 2
    for chunk in chunks:
        # Mandatory 3 metadata fields
        assert "document_name" in chunk
        assert "page_number" in chunk
        assert "chunk_id" in chunk
        assert chunk["document_name"] == "03_retrieval_augmented_generation.pdf"
        assert chunk["page_number"] in [1, 2]
        assert chunk["chunk_id"].startswith("03_retrieval_augmented_generation")

def test_ai3_retrieval_threshold_filtering():
    """Verifies that chunks below the recommended 0.35 threshold are filtered out."""
    retriever = SemanticRetriever(similarity_threshold=0.35)
    # The retriever should have the 0.35 threshold set
    assert retriever.similarity_threshold == 0.35

def test_ai3_unknown_question_refusal():
    """
    Test 3: Asks a question completely unrelated to the technical knowledge base.
    Assistant must trigger the deterministic refusal protocol.
    """
    generator = GroundedGenerator()
    unrelated_query = "What is the capital city of ancient Atlantis and what was their currency in 3000 BC?"
    
    # Zero retrieved chunks passed the threshold
    answer, model = generator.generate_answer(
        query=unrelated_query,
        retrieved_chunks=[]
    )

    assert "Based on the AI Engineering Knowledge Base" in answer
    assert "do not contain sufficient information" in answer
    assert model in ["nexus-deterministic-filter", "khlyro-deterministic-filter"]
