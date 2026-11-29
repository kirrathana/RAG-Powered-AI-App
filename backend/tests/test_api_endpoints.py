"""
AI-4 Integration Test: FastAPI Endpoints Verification.
Tests API status, Health endpoint, Document operations, Chat endpoint, and Conversation CRUD.
"""

import pytest
import sys
from pathlib import Path
from fastapi.testclient import TestClient

backend_dir = Path(__file__).resolve().parent.parent
if str(backend_dir) not in sys.path:
    sys.path.insert(0, str(backend_dir))

from app.main import app

client = TestClient(app)

def test_api_root():
    response = client.get("/")
    assert response.status_code == 200
    data = response.json()
    assert data["app"] == "Nexus AI – Intelligent Knowledge Assistant"
    assert data["status"] == "online"

def test_api_health():
    response = client.get("/api/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "operational"
    assert "vector_db_status" in data
    assert "database_status" in data

def test_api_conversation_lifecycle():
    # 1. Create conversation
    create_res = client.post("/api/conversations", json={"title": "Test Suite Session"})
    assert create_res.status_code == 200
    conv_data = create_res.json()
    conv_id = conv_data["id"]
    assert conv_id is not None
    assert conv_data["title"] == "Test Suite Session"

    # 2. List conversations
    list_res = client.get("/api/conversations")
    assert list_res.status_code == 200
    conv_list = list_res.json()["conversations"]
    assert any(c["id"] == conv_id for c in conv_list)

    # 3. Get conversation detail
    detail_res = client.get(f"/api/conversations/{conv_id}")
    assert detail_res.status_code == 200
    assert detail_res.json()["id"] == conv_id

    # 4. Delete conversation
    del_res = client.delete(f"/api/conversations/{conv_id}")
    assert del_res.status_code == 200

    # 5. Verify deleted
    get_after_del = client.get(f"/api/conversations/{conv_id}")
    assert get_after_del.status_code == 404

def test_api_prompt_engineering_endpoints():
    # Sentiment
    s_res = client.post("/api/prompts/sentiment", json={"text": "Latency was high but retrieval was 100% accurate."})
    assert s_res.status_code == 200
    assert "zero_shot" in s_res.json()
    assert "few_shot" in s_res.json()

    # Math
    m_res = client.post("/api/prompts/math", json={"problem": "Compute total daily cost for 10M tokens at $0.05/M."})
    assert m_res.status_code == 200
    assert "chain_of_thought_steps" in m_res.json()

    # JSON Extract
    j_res = client.post("/api/prompts/json-extract", json={"unstructured_text": "ChromaDB indexed 50 chunks."})
    assert j_res.status_code == 200
    assert "structured_data" in j_res.json()
