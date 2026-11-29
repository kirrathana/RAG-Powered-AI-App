"""
Health and Diagnostic Endpoints for Nexus AI.
Reports backend status, LLM configuration, ChromaDB vector store statistics,
and SQLite database availability without exposing private credentials.
"""

from fastapi import APIRouter
from app.config import settings
from app.models.schemas import HealthResponse
from app.rag.vector_store import vector_store
from app.database.conversation_manager import ConversationManager

router = APIRouter(prefix="/api", tags=["System Health"])

@router.get("/health", response_model=HealthResponse)
async def get_system_health():
    """
    Returns live health telemetry for Nexus AI backend subsystems:
    - LLM status (Groq API key configured or fallback mode)
    - Vector database status and chunk counts
    - SQLite persistence status
    """
    # Check LLM configuration
    has_api_key = bool(
        settings.GROQ_API_KEY and 
        settings.GROQ_API_KEY != "your_groq_api_key_here" and
        len(settings.GROQ_API_KEY) > 10
    )

    # Check Vector Store
    try:
        total_chunks = vector_store.get_total_chunks()
        indexed_docs = vector_store.get_indexed_documents()
        vdb_status = f"healthy ({total_chunks} chunks indexed across {len(indexed_docs)} documents)"
    except Exception as e:
        vdb_status = f"degraded: {str(e)}"
        total_chunks = 0
        indexed_docs = []

    # Check Database
    try:
        conv_mgr = ConversationManager()
        convs = conv_mgr.list_conversations()
        db_status = f"healthy ({len(convs)} active conversations)"
    except Exception as e:
        db_status = f"degraded: {str(e)}"

    return HealthResponse(
        status="operational",
        environment=settings.ENVIRONMENT,
        llm_configured=has_api_key,
        model_name=settings.GROQ_MODEL if has_api_key else f"{settings.GROQ_MODEL} (Local Grounded Fallback)",
        vector_db_status=vdb_status,
        total_indexed_documents=len(indexed_docs),
        total_indexed_chunks=total_chunks,
        database_status=db_status
    )
