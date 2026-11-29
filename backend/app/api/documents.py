"""
Document Management & Ingestion API.
Supports PDF and Markdown file uploads, text extraction via PyMuPDF,
token-aware chunking, vector indexing in ChromaDB, and document deletion.
"""

import shutil
import re
from pathlib import Path
from typing import List
from fastapi import APIRouter, UploadFile, File, HTTPException, status
from app.config import settings
from app.models.schemas import (
    DocumentListResponse,
    DocumentInfo,
    DocumentUploadResponse
)
from app.rag.loader import DocumentLoader
from app.rag.chunker import DocumentChunker
from app.rag.vector_store import vector_store

router = APIRouter(prefix="/api/documents", tags=["Knowledge Base & Documents"])
chunker = DocumentChunker(
    target_chunk_tokens=settings.CHUNK_SIZE_TOKENS,
    chunk_overlap_tokens=settings.CHUNK_OVERLAP_TOKENS
)

@router.get("", response_model=DocumentListResponse)
async def list_documents():
    """
    Returns information about all currently indexed documents in ChromaDB.
    """
    docs_summary = vector_store.get_indexed_documents()
    total_chunks = vector_store.get_total_chunks()

    doc_items = []
    storage_dir = Path(settings.DOCUMENTS_STORAGE_PATH)

    for doc in docs_summary:
        doc_name = doc["document_name"]
        file_path = storage_dir / doc_name
        file_size = file_path.stat().st_size if file_path.exists() else 0
        doc_items.append(DocumentInfo(
            id=doc_name,
            filename=doc_name,
            page_count=doc["max_page"],
            chunk_count=doc["chunk_count"],
            file_size_bytes=file_size,
            created_at="Active",
            status="indexed"
        ))

    return DocumentListResponse(
        total_documents=len(doc_items),
        total_chunks=total_chunks,
        documents=doc_items
    )

@router.post("/upload", response_model=DocumentUploadResponse)
async def upload_document(file: UploadFile = File(...)):
    """
    Uploads a PDF or Markdown document, extracts text using PyMuPDF,
    chunks content (600 tokens with 100 overlap), and indexes chunks in ChromaDB.
    """
    filename = file.filename or "uploaded_document.pdf"
    
    # Validate extension
    ext = Path(filename).suffix.lower()
    if ext not in [".pdf", ".md", ".txt"]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Unsupported file type '{ext}'. Please upload a .pdf, .md, or .txt file."
        )

    # Sanitize filename
    safe_filename = re.sub(r'[^a-zA-Z0-9_\-\.]', '_', filename)
    target_path = Path(settings.DOCUMENTS_STORAGE_PATH) / safe_filename

    # Save to disk
    try:
        with open(target_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to save uploaded file: {str(e)}"
        )

    # Validate size (< 25MB)
    if target_path.stat().st_size > 25 * 1024 * 1024:
        target_path.unlink(missing_ok=True)
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="File size exceeds the 25MB maximum limit."
        )

    # Extract text with PyMuPDF
    try:
        pages_data = DocumentLoader.load_document(target_path)
    except Exception as e:
        target_path.unlink(missing_ok=True)
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=f"Failed to process document content: {str(e)}"
        )

    if not pages_data:
        target_path.unlink(missing_ok=True)
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Uploaded document is empty or contains no extractable text."
        )

    # Chunk document
    chunks = chunker.chunk_document_pages(pages_data, safe_filename)

    # Index in ChromaDB
    try:
        # First delete any existing chunks for this document name to avoid duplicates
        vector_store.delete_document(safe_filename)
        indexed_count = vector_store.add_chunks(chunks)
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to index chunks into vector database: {str(e)}"
        )

    return DocumentUploadResponse(
        message=f"Successfully indexed document '{safe_filename}'",
        document_id=safe_filename,
        filename=safe_filename,
        chunks_created=indexed_count,
        page_count=len(pages_data)
    )

@router.delete("/{document_id}")
async def delete_document(document_id: str):
    """
    Deletes a document and its indexed chunks from ChromaDB and local disk.
    """
    deleted_chunks = vector_store.delete_document(document_id)
    
    # Remove file from storage if present
    file_path = Path(settings.DOCUMENTS_STORAGE_PATH) / document_id
    if file_path.exists():
        try:
            file_path.unlink()
        except Exception:
            pass

    return {
        "message": f"Successfully deleted document '{document_id}'",
        "deleted_chunks": deleted_chunks
    }
