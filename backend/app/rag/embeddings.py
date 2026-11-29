"""
Sentence Transformers Embedding Engine.
Standard model: all-MiniLM-L6-v2 (384 dimensions, L2-normalized).
Includes caching and batch vector computation.
"""

from typing import List
import numpy as np
from sentence_transformers import SentenceTransformer
from app.config import settings

class EmbeddingEngine:
    _instance = None
    _model = None

    def __new__(cls):
        if cls._instance is None:
            cls._instance = super(EmbeddingEngine, cls).__new__(cls)
        return cls._instance

    def __init__(self):
        if self._model is None:
            print(f"Loading embedding model: {settings.EMBEDDING_MODEL_NAME} on {settings.EMBEDDING_DEVICE}...")
            self._model = SentenceTransformer(
                settings.EMBEDDING_MODEL_NAME,
                device=settings.EMBEDDING_DEVICE
            )
            print("Embedding model loaded successfully.")

    def embed_texts(self, texts: List[str]) -> List[List[float]]:
        """
        Embeds a list of strings into 384-dimensional unit-normalized float vectors.
        """
        if not texts:
            return []
        embeddings = self._model.encode(
            texts,
            normalize_embeddings=True,
            show_progress_bar=False,
            convert_to_numpy=True
        )
        return embeddings.tolist()

    def embed_query(self, query: str) -> List[float]:
        """
        Embeds a single user query into a 384-dimensional normalized float vector.
        """
        vector = self._model.encode(
            query,
            normalize_embeddings=True,
            convert_to_numpy=True
        )
        return vector.tolist()

embedding_engine = EmbeddingEngine()
