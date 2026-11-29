"""
Knowledge Base Ingestion and Indexing Engine for Nexus AI.
Processes all 8 technical documents from `backend/knowledge_base/`,
extracts page-level text, splits into 600-token chunks with 100-token overlap,
computes 384-dimensional dense embeddings using all-MiniLM-L6-v2,
and persists them into the ChromaDB collection `nexus_knowledge_base`.
"""

import os
import sys
import shutil
from pathlib import Path

# Add backend directory to sys.path
backend_dir = Path(__file__).resolve().parent
if str(backend_dir) not in sys.path:
    sys.path.insert(0, str(backend_dir))

from app.config import settings
from app.rag.loader import DocumentLoader
from app.rag.chunker import DocumentChunker
from app.rag.vector_store import vector_store

def ingest_all_documents():
    print("=" * 70)
    print("NEXUS AI - KNOWLEDGE BASE INGESTION PIPELINE")
    print("=" * 70)

    kb_dir = Path(settings.KNOWLEDGE_BASE_DIR)
    storage_docs_dir = Path(settings.DOCUMENTS_STORAGE_PATH)
    storage_docs_dir.mkdir(parents=True, exist_ok=True)

    # 1. First, check if PDFs exist or markdown exist
    pdf_dir = kb_dir / "pdfs"
    files_to_index = []
    
    if pdf_dir.exists() and list(pdf_dir.glob("*.pdf")):
        files_to_index.extend(sorted(list(pdf_dir.glob("*.pdf"))))
    
    # Also include markdown source files
    md_files = sorted(list(kb_dir.glob("*.md")))
    if not files_to_index:
        files_to_index = md_files
    else:
        # If PDFs exist, use PDFs as primary for PyMuPDF extraction verification
        print(f"Found {len(files_to_index)} PDF documents in {pdf_dir}")

    print(f"Total documents queued for ingestion: {len(files_to_index)}")

    chunker = DocumentChunker(
        target_chunk_tokens=settings.CHUNK_SIZE_TOKENS,
        chunk_overlap_tokens=settings.CHUNK_OVERLAP_TOKENS
    )

    total_chunks_indexed = 0
    document_summaries = []

    for file_path in files_to_index:
        doc_name = file_path.name
        print(f"\n--> Processing: {doc_name} ({file_path.stat().st_size / 1024:.1f} KB)...")

        # Copy to storage documents directory
        dest_path = storage_docs_dir / doc_name
        shutil.copy2(file_path, dest_path)

        # Extract pages with loader
        pages = DocumentLoader.load_document(file_path)
        print(f"    Extracted {len(pages)} pages using DocumentLoader.")

        # Chunk pages
        chunks = chunker.chunk_document_pages(pages, doc_name)
        print(f"    Generated {len(chunks)} overlapping chunks (600 tokens, 100 overlap).")

        # Index in ChromaDB
        vector_store.delete_document(doc_name)
        indexed_count = vector_store.add_chunks(chunks)
        total_chunks_indexed += indexed_count
        print(f"    Indexed {indexed_count} chunks into ChromaDB collection '{settings.CHROMA_COLLECTION_NAME}'.")

        document_summaries.append({
            "name": doc_name,
            "pages": len(pages),
            "chunks": len(chunks)
        })

    print("\n" + "=" * 70)
    print("INGESTION COMPLETE SUMMARY")
    print("=" * 70)
    print(f"{'Document Name':<45} | {'Pages':<6} | {'Chunks':<6}")
    print("-" * 70)
    for doc in document_summaries:
        print(f"{doc['name']:<45} | {doc['pages']:<6} | {doc['chunks']:<6}")
    print("-" * 70)
    print(f"Total Documents: {len(document_summaries)}")
    print(f"Total Chunks in ChromaDB: {total_chunks_indexed}")
    print(f"Chroma Storage Location: {settings.CHROMA_PERSIST_DIRECTORY}")
    print("=" * 70)

if __name__ == "__main__":
    ingest_all_documents()
