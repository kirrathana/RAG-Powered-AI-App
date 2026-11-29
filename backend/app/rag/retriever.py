"""
Nexus AI Semantic Retriever.
Performs dense query embedding, approximate nearest neighbor retrieval,
threshold filtering (threshold >= 0.35), and citation assembly.
"""

from typing import List, Dict, Any, Tuple
from app.config import settings
from app.rag.embeddings import embedding_engine
from app.rag.vector_store import vector_store
from app.models.schemas import SourceCitation

class SemanticRetriever:
    """
    Retrieves grounded document passages and filters out low-confidence semantic noise.
    """

    def __init__(self, similarity_threshold: float = None, top_k: int = None):
        self.similarity_threshold = (
            similarity_threshold if similarity_threshold is not None 
            else settings.SIMILARITY_THRESHOLD
        )
        self.top_k = top_k if top_k is not None else settings.TOP_K_RETRIEVAL

    def retrieve(self, query: str) -> Tuple[List[SourceCitation], List[Dict[str, Any]]]:
        """
        Embeds the query and queries ChromaDB.
        Filters candidates below the recommended similarity threshold (0.25).
        Returns:
            Tuple[List[SourceCitation], List[Dict[str, Any]]]
        """
        threshold = self.similarity_threshold if self.similarity_threshold is not None else settings.SIMILARITY_THRESHOLD
        k = self.top_k if self.top_k is not None else settings.TOP_K_RETRIEVAL
        query_vec = embedding_engine.embed_query(query)
        candidates = vector_store.query(query_vector=query_vec, top_k=k)

        filtered_chunks: List[Dict[str, Any]] = []
        citations: List[SourceCitation] = []

        for c in candidates:
            if c["similarity_score"] >= threshold:
                filtered_chunks.append(c)
                citations.append(
                    SourceCitation(
                        document_name=c["document_name"],
                        page_number=c["page_number"],
                        chunk_id=c["chunk_id"],
                        content=c["content"],
                        similarity_score=c["similarity_score"]
                    )
                )

        return citations, filtered_chunks

retriever = SemanticRetriever()
