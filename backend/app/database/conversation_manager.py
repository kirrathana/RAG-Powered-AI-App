import sqlite3
import json
import uuid
from typing import List, Optional, Tuple
from pathlib import Path
from datetime import datetime
from app.config import settings
from app.models.schemas import ChatMessage, SourceCitation, ConversationSummary

class ConversationManager:
    """
    Transactional SQLite persistence layer for Nexus AI conversations and messages.
    Supports multi-turn memory, cascade deletion, and sliding-window context retrieval.
    """

    def __init__(self, db_path: Optional[str] = None):
        self.db_path = db_path or settings.SQLITE_DB_PATH
        Path(self.db_path).parent.mkdir(parents=True, exist_ok=True)
        self._init_db()

    def _get_connection(self) -> sqlite3.Connection:
        conn = sqlite3.connect(self.db_path)
        conn.row_factory = sqlite3.Row
        conn.execute("PRAGMA foreign_keys = ON")
        return conn

    def _init_db(self):
        with self._get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("""
            CREATE TABLE IF NOT EXISTS conversations (
                id TEXT PRIMARY KEY,
                title TEXT NOT NULL,
                created_at TEXT NOT NULL,
                updated_at TEXT NOT NULL
            )
            """)
            cursor.execute("""
            CREATE TABLE IF NOT EXISTS messages (
                id TEXT PRIMARY KEY,
                conversation_id TEXT NOT NULL,
                role TEXT NOT NULL CHECK(role IN ('user', 'assistant', 'system')),
                content TEXT NOT NULL,
                sources TEXT,
                created_at TEXT NOT NULL,
                FOREIGN KEY(conversation_id) REFERENCES conversations(id) ON DELETE CASCADE
            )
            """)
            cursor.execute("CREATE INDEX IF NOT EXISTS idx_messages_conv ON messages(conversation_id)")
            conn.commit()

    def create_conversation(self, title: str = "New Conversation") -> str:
        conv_id = str(uuid.uuid4())
        now = datetime.utcnow().isoformat()
        with self._get_connection() as conn:
            conn.execute(
                "INSERT INTO conversations (id, title, created_at, updated_at) VALUES (?, ?, ?, ?)",
                (conv_id, title, now, now)
            )
            conn.commit()
        return conv_id

    def list_conversations(self) -> List[ConversationSummary]:
        with self._get_connection() as conn:
            cursor = conn.execute("""
                SELECT c.id, c.title, c.created_at, c.updated_at, COUNT(m.id) as message_count
                FROM conversations c
                LEFT JOIN messages m ON c.id = m.conversation_id
                GROUP BY c.id
                ORDER BY c.updated_at DESC
            """)
            rows = cursor.fetchall()
            return [
                ConversationSummary(
                    id=row["id"],
                    title=row["title"],
                    created_at=row["created_at"],
                    updated_at=row["updated_at"],
                    message_count=row["message_count"]
                )
                for row in rows
            ]

    def get_conversation(self, conv_id: str) -> Optional[ConversationSummary]:
        with self._get_connection() as conn:
            cursor = conn.execute("""
                SELECT c.id, c.title, c.created_at, c.updated_at, COUNT(m.id) as message_count
                FROM conversations c
                LEFT JOIN messages m ON c.id = m.conversation_id
                WHERE c.id = ?
                GROUP BY c.id
            """, (conv_id,))
            row = cursor.fetchone()
            if not row:
                return None
            return ConversationSummary(
                id=row["id"],
                title=row["title"],
                created_at=row["created_at"],
                updated_at=row["updated_at"],
                message_count=row["message_count"]
            )

    def get_messages(self, conv_id: str) -> List[ChatMessage]:
        with self._get_connection() as conn:
            cursor = conn.execute(
                "SELECT id, role, content, sources, created_at FROM messages WHERE conversation_id = ? ORDER BY created_at ASC",
                (conv_id,)
            )
            rows = cursor.fetchall()
            messages = []
            for row in rows:
                sources = None
                if row["sources"]:
                    try:
                        raw_sources = json.loads(row["sources"])
                        sources = [SourceCitation(**s) for s in raw_sources]
                    except Exception:
                        sources = None
                messages.append(ChatMessage(
                    id=row["id"],
                    role=row["role"],
                    content=row["content"],
                    sources=sources,
                    created_at=row["created_at"]
                ))
            return messages

    def get_recent_messages_sliding_window(self, conv_id: str, limit: int = 6) -> List[dict]:
        """
        Retrieves the last `limit` messages formatted for the LLM chat completions API.
        Enforces AI-1 sliding window context management.
        """
        messages = self.get_messages(conv_id)
        recent = messages[-limit:] if len(messages) > limit else messages
        return [{"role": m.role, "content": m.content} for m in recent]

    def add_message(
        self,
        conv_id: str,
        role: str,
        content: str,
        sources: Optional[List[SourceCitation]] = None
    ) -> str:
        msg_id = str(uuid.uuid4())
        now = datetime.utcnow().isoformat()
        sources_json = json.dumps([s.model_dump() for s in sources]) if sources else None
        
        with self._get_connection() as conn:
            conn.execute(
                "INSERT INTO messages (id, conversation_id, role, content, sources, created_at) VALUES (?, ?, ?, ?, ?, ?)",
                (msg_id, conv_id, role, content, sources_json, now)
            )
            # Update conversation timestamp and optionally update title if first message
            cursor = conn.execute("SELECT COUNT(*) as cnt FROM messages WHERE conversation_id = ?", (conv_id,))
            count = cursor.fetchone()["cnt"]
            if count == 1 and role == "user":
                # Create a concise title from the first question
                snippet = content.strip().split("\n")[0][:45]
                title = snippet if len(snippet) < 45 else snippet + "..."
                conn.execute(
                    "UPDATE conversations SET title = ?, updated_at = ? WHERE id = ?",
                    (title, now, conv_id)
                )
            else:
                conn.execute(
                    "UPDATE conversations SET updated_at = ? WHERE id = ?",
                    (now, conv_id)
                )
            conn.commit()
        return msg_id

    def delete_conversation(self, conv_id: str) -> bool:
        with self._get_connection() as conn:
            cursor = conn.execute("DELETE FROM conversations WHERE id = ?", (conv_id,))
            conn.commit()
            return cursor.rowcount > 0

    def clear_all(self):
        with self._get_connection() as conn:
            conn.execute("DELETE FROM messages")
            conn.execute("DELETE FROM conversations")
            conn.commit()
