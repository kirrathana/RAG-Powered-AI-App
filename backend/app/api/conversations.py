"""
Conversation Management API for Nexus AI.
Supports creating, listing, viewing, and deleting multi-turn conversational sessions.
"""

from fastapi import APIRouter, HTTPException, status
from app.models.schemas import (
    ConversationListResponse,
    ConversationDetailResponse,
    ConversationCreateRequest,
    ConversationSummary
)
from app.database.conversation_manager import ConversationManager

router = APIRouter(prefix="/api/conversations", tags=["Conversations"])
conv_mgr = ConversationManager()

@router.get("", response_model=ConversationListResponse)
async def list_conversations():
    """
    Returns list of all stored conversations ordered by most recent activity.
    """
    convs = conv_mgr.list_conversations()
    return ConversationListResponse(conversations=convs)

@router.post("", response_model=ConversationSummary)
async def create_conversation(request: ConversationCreateRequest = None):
    """
    Initializes a new conversational session.
    """
    title = request.title if request and request.title else "New Conversation"
    conv_id = conv_mgr.create_conversation(title=title)
    conv = conv_mgr.get_conversation(conv_id)
    if not conv:
        raise HTTPException(status_code=500, detail="Failed to create conversation session.")
    return conv

@router.get("/{conversation_id}", response_model=ConversationDetailResponse)
async def get_conversation(conversation_id: str):
    """
    Retrieves full message history and citations for a specific conversation.
    """
    conv = conv_mgr.get_conversation(conversation_id)
    if not conv:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Conversation '{conversation_id}' not found."
        )

    messages = conv_mgr.get_messages(conversation_id)
    return ConversationDetailResponse(
        id=conv.id,
        title=conv.title,
        created_at=conv.created_at,
        updated_at=conv.updated_at,
        messages=messages
    )

@router.delete("/{conversation_id}")
async def delete_conversation(conversation_id: str):
    """
    Deletes a conversation and all its messages (cascading).
    """
    success = conv_mgr.delete_conversation(conversation_id)
    if not success:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Conversation '{conversation_id}' not found."
        )
    return {"message": f"Conversation '{conversation_id}' deleted successfully."}
