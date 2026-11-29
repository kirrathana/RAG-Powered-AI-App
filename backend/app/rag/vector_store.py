"""
Persistent ChromaDB Vector Store Integration for Nexus AI.
Indexes chunk embeddings with source metadata (document_name, page_number, chunk_id)
and supports cosine similarity search, metadata filtering, and document deletion.
"""

from typing import List, Dict, Any, Optional
from pathlib import Path
import chromadb
from chromadb.config import Settings as ChromaSettings
from app.config import settings
from app.rag.embeddings import embedding_engine

class VectorStore:
    _instance = None

    def __new__(cls):
        if cls._instance is None:
            cls._instance = super(VectorStore, cls).__new__(cls)
            cls._instance._initialized = False
        return cls._instance

    def __init__(self):
        if self._initialized:
            return
        Path(settings.CHROMA_PERSIST_DIRECTORY).mkdir(parents=True, exist_ok=True)
        self.client = chromadb.PersistentClient(
            path=settings.CHROMA_PERSIST_DIRECTORY,
            settings=ChromaSettings(
                anonymized_telemetry=False,
                allow_reset=True
            )
        )
        self.collection = self.client.get_or_create_collection(
            name=settings.CHROMA_COLLECTION_NAME,
            metadata={"hnsw:space": "cosine"}
        )
        self._initialized = True

    def add_chunks(self, chunks: List[Dict[str, Any]]) -> int:
        """
        Embeds and indexes document chunks in ChromaDB.
        Mandatory metadata: document_name, page_number, chunk_id.
        """
        if not chunks:
            return 0

        ids = [c["chunk_id"] for c in chunks]
        texts = [c["content"] for c in chunks]
        metadatas = [
            {
                "document_name": str(c["document_name"]),
                "page_number": int(c["page_number"]),
                "chunk_id": str(c["chunk_id"]),
                "token_count": int(c.get("token_count", len(c["content"]) // 4)),
                "char_count": int(c.get("char_count", len(c["content"])))
            }
            for c in chunks
        ]

        # Generate dense embeddings
        embeddings = embedding_engine.embed_texts(texts)

        # Upsert into ChromaDB
        self.collection.upsert(
            ids=ids,
            embeddings=embeddings,
            documents=texts,
            metadatas=metadatas
        )
        return len(chunks)

    def query(
        self,
        query_vector: List[float],
        top_k: int = 4
    ) -> List[Dict[str, Any]]:
        """
        Executes approximate nearest neighbor search in cosine space.
        Returns retrieved passages with distance, metadata, and content.
        """
        count = self.collection.count()
        if count == 0:
            return []

        actual_k = min(top_k, count)
        results = self.collection.query(
            query_embeddings=[query_vector],
            n_results=actual_k,
            include=["documents", "metadatas", "distances"]
        )

        retrieved = []
        if results and "documents" in results and results["documents"]:
            docs = results["documents"][0]
            metas = results["metadatas"][0]
            distances = results["distances"][0]

            for doc, meta, dist in zip(docs, metas, distances):
                # Chroma cosine distance = 1 - cosine_similarity
                # Cosine similarity = 1 - distance
                similarity = max(0.0, min(1.0, 1.0 - dist))
                retrieved.append({
                    "content": doc,
                    "document_name": meta.get("document_name", "Unknown"),
                    "page_number": meta.get("page_number", 1),
                    "chunk_id": meta.get("chunk_id", ""),
                    "similarity_score": round(similarity, 4),
                    "cosine_distance": round(dist, 4)
                })

        return retrieved

    def delete_document(self, document_name: str) -> int:
        """
        Deletes all chunks belonging to a document from ChromaDB.
        """
        # Find matching chunk IDs
        results = self.collection.get(
            where={"document_name": document_name},
            include=["metadatas"]
        )
        if results and "ids" in results and results["ids"]:
            chunk_ids = results["ids"]
            self.collection.delete(ids=chunk_ids)
            return len(chunk_ids)
        return 0

    def get_total_chunks(self) -> int:
        return self.collection.count()

    def get_indexed_documents(self) -> List[Dict[str, Any]]:
        """
        Aggregates metadata for all unique indexed documents.
        """
        results = self.collection.get(include=["metadatas"])
        if not results or not results["metadatas"]:
            return []

        doc_summary: Dict[str, Dict[str, Any]] = {}
        for meta in results["metadatas"]:
            d_name = meta.get("document_name", "Unknown")
            page = meta.get("page_number", 1)
            if d_name not in doc_summary:
                doc_summary[d_name] = {
                    "document_name": d_name,
                    "chunk_count": 0,
                    "max_page": 1
                }
            doc_summary[d_name]["chunk_count"] += 1
            if page > doc_summary[d_name]["max_page"]:
                doc_summary[d_name]["max_page"] = page

        return list(doc_summary.values())

    def reset(self):
        """Resets the collection (for testing)."""
        self.client.delete_collection(settings.CHROMA_COLLECTION_NAME)
        self.collection = self.client.get_or_create_collection(
            name=settings.CHROMA_COLLECTION_NAME,
            metadata={"hnsw:space": "cosine"}
        )

vector_store = VectorStore()
