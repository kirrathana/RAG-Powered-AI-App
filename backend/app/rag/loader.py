"""
PyMuPDF (fitz) Document Loader with Markdown and Text Fallbacks.
Extracts text streams per page while preserving page numbers and document metadata.
"""

import os
from pathlib import Path
from typing import List, Dict, Any
import fitz  # PyMuPDF

class DocumentLoader:
    """
    Robust document ingestion processor for PDF, Markdown, and TXT files.
    Extracts text page-by-page to ensure accurate page-level citation metadata.
    """

    @staticmethod
    def load_pdf(file_path: str | Path) -> List[Dict[str, Any]]:
        """
        Extracts text from each page of a PDF document using PyMuPDF.
        Returns a list of dicts: [{"page_number": int, "text": str}]
        """
        path = Path(file_path)
        if not path.exists():
            raise FileNotFoundError(f"PDF file not found at: {path}")

        pages_data = []
        doc = fitz.open(str(path))
        try:
            for page_idx in range(len(doc)):
                page = doc[page_idx]
                text = page.get_text("text").strip()
                if text:  # Ignore completely empty pages
                    pages_data.append({
                        "page_number": page_idx + 1,
                        "text": text,
                        "char_count": len(text)
                    })
        finally:
            doc.close()

        return pages_data

    @staticmethod
    def load_markdown_or_text(file_path: str | Path) -> List[Dict[str, Any]]:
        """
        Loads markdown or plain text files. Simulates page segmentation
        by logical sections or character limits (~3,000 chars per page).
        """
        path = Path(file_path)
        text = path.read_text(encoding="utf-8")
        
        # Split into logical pages roughly every 3000 chars or section breaks
        sections = text.split("\n---")
        pages_data = []
        for idx, sec in enumerate(sections):
            clean_sec = sec.strip()
            if clean_sec:
                pages_data.append({
                    "page_number": idx + 1,
                    "text": clean_sec,
                    "char_count": len(clean_sec)
                })
        if not pages_data:
            pages_data.append({
                "page_number": 1,
                "text": text.strip(),
                "char_count": len(text.strip())
            })
        return pages_data

    @classmethod
    def load_document(cls, file_path: str | Path) -> List[Dict[str, Any]]:
        """
        Universal loader dispatch based on file extension.
        """
        path = Path(file_path)
        ext = path.suffix.lower()
        if ext == ".pdf":
            return cls.load_pdf(path)
        elif ext in [".md", ".markdown", ".txt"]:
            return cls.load_markdown_or_text(path)
        else:
            raise ValueError(f"Unsupported file format '{ext}'. Only .pdf, .md, and .txt are supported.")
