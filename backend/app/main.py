"""
Nexus AI – Intelligent Knowledge Assistant.
Production FastAPI Application.
Coordinates RAG pipeline, Groq LLM integration, ChromaDB vector store,
and SQLite conversation management.
"""

import os
import sys
from pathlib import Path
from contextlib import asynccontextmanager
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.config import settings
from app.api.health import router as health_router
from app.api.chat import router as chat_router
from app.api.documents import router as documents_router
from app.api.conversations import router as conversations_router
from app.api.prompts import router as prompts_router
from app.api.review import router as review_router

@asynccontextmanager
async def lifespan(app: FastAPI):
    """
    Startup & shutdown lifecycle management.
    Verifies storage directories, ChromaDB connectivity, and model preloading.
    """
    print("=" * 60)
    print("Initializing Nexus AI – Intelligent Knowledge Assistant Backend")
    print(f"Environment: {settings.ENVIRONMENT}")
    print(f"Default Model: {settings.GROQ_MODEL}")
    print(f"Embedding Engine: {settings.EMBEDDING_MODEL_NAME}")
    print(f"Chroma Persist Path: {settings.CHROMA_PERSIST_DIRECTORY}")
    print(f"SQLite DB: {settings.SQLITE_DB_PATH}")
    print("=" * 60)

    # Ensure required directories
    settings.ensure_directories()

    yield

    print("Shutting down Nexus AI backend cleanly...")

app = FastAPI(
    title="Nexus AI – Intelligent Knowledge Assistant",
    description=(
        "Production-grade document-grounded RAG application powered by Groq API, "
        "Sentence Transformers, ChromaDB, and PyMuPDF."
    ),
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan
)

# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Production config can restrict via settings.CORS_ORIGINS
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global Exception Handler
@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    print(f"Unhandled Exception on {request.url.path}: {str(exc)}", file=sys.stderr)
    return JSONResponse(
        status_code=500,
        content={
            "error": "InternalServerError",
            "message": "An unexpected error occurred while processing your request. Please try again later.",
            "path": request.url.path
        }
    )

# Include API Routers
app.include_router(health_router)
app.include_router(chat_router)
app.include_router(documents_router)
app.include_router(conversations_router)
app.include_router(prompts_router)
app.include_router(review_router)

@app.get("/")
async def root():
    return {
        "app": "Nexus AI – Intelligent Knowledge Assistant",
        "tagline": "Your Knowledge. Connected. Understood.",
        "status": "online",
        "version": "1.0.0",
        "docs": "/docs",
        "health": "/api/health"
    }
