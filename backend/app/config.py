import os
from pathlib import Path
from typing import List
from pydantic_settings import BaseSettings, SettingsConfigDict
from pydantic import Field

BASE_DIR = Path(__file__).resolve().parent.parent

class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=str(BASE_DIR / ".env"),
        env_file_encoding="utf-8",
        extra="ignore"
    )

    # Server Settings
    HOST: str = "0.0.0.0"
    PORT: int = 8000
    ENVIRONMENT: str = "development"
    CORS_ORIGINS: List[str] = [
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "https://nexus-ai.vercel.app",
        "https://khlyro.vercel.app",
        "https://*.vercel.app"
    ]
    APP_NAME: str = "Khlyro"

    # Groq API Configuration
    GROQ_API_KEY: str = Field(default="", description="Groq API Key")
    GROQ_MODEL: str = "openai/gpt-oss-20b"
    GROQ_FALLBACK_MODEL: str = "llama-3.3-70b-versatile"
    GROQ_TEMPERATURE: float = 0.2
    GROQ_MAX_TOKENS: int = 2048
    GROQ_TIMEOUT_SECONDS: int = 45

    # RAG & Embeddings
    EMBEDDING_MODEL_NAME: str = "all-MiniLM-L6-v2"
    EMBEDDING_DEVICE: str = "cpu"
    CHUNK_SIZE_TOKENS: int = 600
    CHUNK_OVERLAP_TOKENS: int = 100
    TOP_K_RETRIEVAL: int = 4
    SIMILARITY_THRESHOLD: float = 0.25  # Cosine similarity threshold for RAG retrieval

    # Conversational Memory
    MAX_HISTORY_MESSAGES: int = 6  # 3 turns sliding-window

    # Storage Paths
    STORAGE_DIR: Path = BASE_DIR / "storage"
    CHROMA_PERSIST_DIRECTORY: str = str(BASE_DIR / "storage" / "chromadb")
    CHROMA_COLLECTION_NAME: str = "nexus_knowledge_base"
    SQLITE_DB_PATH: str = str(BASE_DIR / "storage" / "nexus_conversations.db")
    DOCUMENTS_STORAGE_PATH: str = str(BASE_DIR / "storage" / "documents")
    KNOWLEDGE_BASE_DIR: str = str(BASE_DIR / "knowledge_base")

    def ensure_directories(self):
        Path(self.CHROMA_PERSIST_DIRECTORY).mkdir(parents=True, exist_ok=True)
        Path(self.SQLITE_DB_PATH).parent.mkdir(parents=True, exist_ok=True)
        Path(self.DOCUMENTS_STORAGE_PATH).mkdir(parents=True, exist_ok=True)

settings = Settings()
settings.ensure_directories()
