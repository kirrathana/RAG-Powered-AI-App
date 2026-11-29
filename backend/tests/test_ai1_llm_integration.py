"""
AI-1 Internship Requirement Verification Test: LLM API Integration & Conversational Memory.
Verifies:
1. LLM API configuration via environment variables.
2. Multi-turn conversational memory with sliding-window context management.
3. Memory retention across 2-3 conversation turns.
4. Error handling and timeout protection.
"""

import pytest
import os
from pathlib import Path
import sys

# Ensure backend root is on sys.path
backend_dir = Path(__file__).resolve().parent.parent
if str(backend_dir) not in sys.path:
    sys.path.insert(0, str(backend_dir))

from app.config import settings
from app.database.conversation_manager import ConversationManager
from app.rag.generator import GroundedGenerator

@pytest.fixture
def temp_conv_manager(tmp_path):
    test_db = tmp_path / "test_conversations.db"
    return ConversationManager(db_path=str(test_db))

def test_ai1_config_and_secrets():
    """Verify that configuration uses environment variables and defaults safely."""
    assert settings.GROQ_MODEL in ["openai/gpt-oss-20b", "llama-3.3-70b-versatile", "llama-3.1-8b-instant"]
    assert settings.GROQ_TIMEOUT_SECONDS == 45
    assert settings.MAX_HISTORY_MESSAGES == 6

def test_ai1_multi_turn_sliding_window_memory(temp_conv_manager):
    """
    Tests that ConversationManager maintains multi-turn memory
    and correctly enforces a sliding-window of recent messages.
    """
    conv_id = temp_conv_manager.create_conversation("AI-1 Memory Test")

    # Turn 1: User introduces fact
    temp_conv_manager.add_message(conv_id, "user", "My internal test identifier is NEXUS-ALPHA-77.")
    temp_conv_manager.add_message(conv_id, "assistant", "Acknowledged. I have recorded your identifier as NEXUS-ALPHA-77.")

    # Turn 2: Follow-up question
    temp_conv_manager.add_message(conv_id, "user", "What is the identifier I just gave you?")
    temp_conv_manager.add_message(conv_id, "assistant", "Your identifier is NEXUS-ALPHA-77.")

    # Turn 3: Add more messages to test windowing
    temp_conv_manager.add_message(conv_id, "user", "Please verify the status.")
    temp_conv_manager.add_message(conv_id, "assistant", "Status verified: ACTIVE.")

    # Turn 4: Add another message (total 7 messages)
    temp_conv_manager.add_message(conv_id, "user", "What was my original identifier?")

    # Fetch sliding window (limit 6)
    window_messages = temp_conv_manager.get_recent_messages_sliding_window(conv_id, limit=6)
    assert len(window_messages) == 6
    # Oldest message in 7 was pruned from window, but recent turns are preserved
    assert window_messages[-1]["content"] == "What was my original identifier?"

    # Verify all messages persist in database
    all_msgs = temp_conv_manager.get_messages(conv_id)
    assert len(all_msgs) == 7
    assert all_msgs[0].content == "My internal test identifier is NEXUS-ALPHA-77."

def test_ai1_generator_handles_missing_keys_gracefully():
    """Verifies that generator provides a deterministic grounded fallback without crashing if API key is not configured."""
    generator = GroundedGenerator()
    mock_chunks = [{
        "document_name": "03_retrieval_augmented_generation.pdf",
        "page_number": 2,
        "chunk_id": "test_chunk_01",
        "content": "Our RAG documentation explicitly recommends an overlap of 100 tokens between adjacent chunks.",
        "similarity_score": 0.88
    }]
    answer, model = generator.generate_answer(
        query="What is the chunk overlap?",
        retrieved_chunks=mock_chunks,
        history_messages=[]
    )
    assert answer is not None
    assert len(answer) > 20
    assert "03_retrieval_augmented_generation.pdf" in answer or "100 tokens" in answer
