"""
Chat Inference API for Nexus AI.
Executes RAG retrieval, context formatting, sliding-window conversation history,
and grounded generation. Stores messages and citations in SQLite.
"""

from fastapi import APIRouter, HTTPException, status
from app.config import settings
from app.models.schemas import ChatRequest, ChatResponse
from app.rag.retriever import retriever
from app.rag.generator import generator
from app.database.conversation_manager import ConversationManager

router = APIRouter(prefix="/api", tags=["Chat & Inference"])
conv_mgr = ConversationManager()

@router.post("/chat", response_model=ChatResponse)
async def process_chat(request: ChatRequest):
    """
    Core conversational RAG endpoint:
    1. Resolves or initializes conversation session.
    2. Retrieves grounded passages from ChromaDB (similarity >= 0.35).
    3. Retrieves recent conversation history (sliding-window limit = 6).
    4. Generates an answer strictly grounded in retrieved documents.
    5. Saves user and assistant messages with source citations.
    """
    user_query = request.message.strip()
    if not user_query:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Message content cannot be empty."
        )

    # 1. Resolve conversation ID
    conv_id = request.conversation_id
    if not conv_id:
        conv_id = conv_mgr.create_conversation(title="New Conversation")
    else:
        existing = conv_mgr.get_conversation(conv_id)
        if not existing:
            # Create if not exists with provided ID
            conv_id = conv_mgr.create_conversation(title="New Conversation")

    # 2. Retrieve grounded document chunks
    citations, retrieved_chunks = retriever.retrieve(user_query)

    # 3. Retrieve sliding-window conversation history (last 6 messages)
    history_messages = conv_mgr.get_recent_messages_sliding_window(
        conv_id,
        limit=settings.MAX_HISTORY_MESSAGES
    )

    # 4. Generate grounded answer
    answer_text, model_used = generator.generate_answer(
        query=user_query,
        retrieved_chunks=retrieved_chunks,
        history_messages=history_messages
    )

    # 5. Persist user message and assistant response
    conv_mgr.add_message(
        conv_id=conv_id,
        role="user",
        content=user_query
    )

    conv_mgr.add_message(
        conv_id=conv_id,
        role="assistant",
        content=answer_text,
        sources=citations
    )

    return ChatResponse(
        conversation_id=conv_id,
        message=answer_text,
        sources=citations,
        retrieval_count=len(citations),
        model_used=model_used
    )
