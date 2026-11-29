"""
Semantic and Token-Aware Document Chunker.
Splits document pages into chunks of ~600 tokens with 100 token overlap,
preserving mandatory metadata: document_name, page_number, and chunk_id.
"""

import re
from typing import List, Dict, Any

class DocumentChunker:
    """
    Splits text streams into overlapping chunks using hierarchical character boundaries.
    Estimates tokens using standard heuristic (approx. 4 characters per token).
    """

    def __init__(
        self,
        target_chunk_tokens: int = 600,
        chunk_overlap_tokens: int = 100,
        chars_per_token: int = 4
    ):
        self.chunk_size_chars = target_chunk_tokens * chars_per_token  # ~2400 chars
        self.overlap_chars = chunk_overlap_tokens * chars_per_token    # ~400 chars
        self.separators = ["\n\n", "\n", ". ", "; ", ", ", " "]

    def _split_text_recursive(self, text: str, max_chars: int) -> List[str]:
        if len(text) <= max_chars:
            return [text]

        # Find best separator
        selected_sep = " "
        for sep in self.separators:
            if sep in text:
                selected_sep = sep
                break

        parts = text.split(selected_sep)
        splits = []
        current = []
        current_len = 0

        for part in parts:
            part_len = len(part) + len(selected_sep)
            if current_len + part_len > max_chars and current:
                splits.append(selected_sep.join(current))
                current = [part]
                current_len = len(part)
            else:
                current.append(part)
                current_len += part_len

        if current:
            splits.append(selected_sep.join(current))
        return splits

    def chunk_document_pages(
        self,
        pages: List[Dict[str, Any]],
        document_name: str
    ) -> List[Dict[str, Any]]:
        """
        Chunks pages while attaching mandatory metadata:
        - document_name
        - page_number
        - chunk_id (<doc>_p<page>_c<idx>)
        """
        chunks: List[Dict[str, Any]] = []
        global_chunk_idx = 0

        # Sanitize document name for ID
        safe_doc_name = re.sub(r'[^a-zA-Z0-9_\-\.]', '_', document_name)

        for page in pages:
            page_num = page["page_number"]
            page_text = page["text"]

            if len(page_text) <= self.chunk_size_chars:
                # Page fits entirely in one chunk
                chunk_id = f"{safe_doc_name}_p{page_num}_c{global_chunk_idx}"
                chunks.append({
                    "chunk_id": chunk_id,
                    "document_name": document_name,
                    "page_number": page_num,
                    "content": page_text,
                    "token_count": len(page_text) // 4,
                    "char_count": len(page_text)
                })
                global_chunk_idx += 1
            else:
                # Split with overlap
                start = 0
                step = self.chunk_size_chars - self.overlap_chars
                text_len = len(page_text)

                while start < text_len:
                    end = min(start + self.chunk_size_chars, text_len)
                    sub_text = page_text[start:end].strip()
                    
                    if sub_text:
                        chunk_id = f"{safe_doc_name}_p{page_num}_c{global_chunk_idx}"
                        chunks.append({
                            "chunk_id": chunk_id,
                            "document_name": document_name,
                            "page_number": page_num,
                            "content": sub_text,
                            "token_count": len(sub_text) // 4,
                            "char_count": len(sub_text)
                        })
                        global_chunk_idx += 1

                    if end == text_len:
                        break
                    start += step

        return chunks
