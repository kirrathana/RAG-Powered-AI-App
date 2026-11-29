import {
  ConversationSession,
  ConversationMessage,
  ConversationSummary,
  SourceCitation
} from './types';
import { getTursoClient, ensureDatabaseTables } from '@/lib/db/turso';

// Local in-memory fallback when Turso credentials are absent (development mode)
const inMemoryConversations = new Map<string, ConversationSession>();

export class ConversationStore {
  /**
   * Creates a new conversation and persists it to Turso (or in-memory fallback).
   */
  async createConversation(title: string = 'New Conversation'): Promise<string> {
    const id = `conv_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const now = new Date().toISOString();

    const client = getTursoClient();
    if (client) {
      try {
        await ensureDatabaseTables();
        await client.execute({
          sql: `INSERT INTO conversations (id, title, created_at, updated_at) VALUES (?, ?, ?, ?)`,
          args: [id, title, now, now],
        });
        return id;
      } catch (err) {
        console.warn('Turso createConversation failed, falling back to memory:', err);
      }
    }

    // Fallback: in-memory
    const session: ConversationSession = {
      id,
      title,
      created_at: now,
      updated_at: now,
      messages: [],
    };
    inMemoryConversations.set(id, session);
    return id;
  }

  /**
   * Lists all conversation summaries ordered by updated_at DESC.
   */
  async listConversations(): Promise<ConversationSummary[]> {
    const client = getTursoClient();
    if (client) {
      try {
        await ensureDatabaseTables();
        const rs = await client.execute(`
          SELECT 
            c.id, 
            c.title, 
            c.created_at, 
            c.updated_at, 
            COUNT(m.id) as message_count
          FROM conversations c
          LEFT JOIN messages m ON c.id = m.conversation_id
          GROUP BY c.id
          ORDER BY c.updated_at DESC
        `);

        return rs.rows.map((row) => ({
          id: String(row.id),
          title: String(row.title),
          created_at: String(row.created_at),
          updated_at: String(row.updated_at),
          message_count: Number(row.message_count || 0),
        }));
      } catch (err) {
        console.warn('Turso listConversations failed, falling back to memory:', err);
      }
    }

    // Fallback: in-memory
    const list: ConversationSummary[] = [];
    inMemoryConversations.forEach((conv) => {
      list.push({
        id: conv.id,
        title: conv.title,
        created_at: conv.created_at,
        updated_at: conv.updated_at,
        message_count: conv.messages.length,
      });
    });

    return list.sort((a, b) => b.updated_at.localeCompare(a.updated_at));
  }

  /**
   * Retrieves a conversation session by ID including its ordered messages and citations.
   */
  async getConversation(id: string): Promise<ConversationSession | null> {
    const client = getTursoClient();
    if (client) {
      try {
        await ensureDatabaseTables();
        const convResult = await client.execute({
          sql: `SELECT id, title, created_at, updated_at FROM conversations WHERE id = ?`,
          args: [id],
        });

        if (convResult.rows.length === 0) {
          return null;
        }

        const convRow = convResult.rows[0];

        const msgResult = await client.execute({
          sql: `SELECT id, role, content, sources_json, created_at FROM messages WHERE conversation_id = ? ORDER BY created_at ASC`,
          args: [id],
        });

        const messages: ConversationMessage[] = msgResult.rows.map((row) => {
          let sources: SourceCitation[] | undefined;
          if (row.sources_json && typeof row.sources_json === 'string') {
            try {
              sources = JSON.parse(row.sources_json);
            } catch {
              sources = undefined;
            }
          }

          return {
            id: String(row.id),
            role: row.role as 'user' | 'assistant',
            content: String(row.content),
            sources,
            created_at: String(row.created_at),
          };
        });

        return {
          id: String(convRow.id),
          title: String(convRow.title),
          created_at: String(convRow.created_at),
          updated_at: String(convRow.updated_at),
          messages,
        };
      } catch (err) {
        console.warn('Turso getConversation failed, falling back to memory:', err);
      }
    }

    // Fallback: in-memory
    return inMemoryConversations.get(id) || null;
  }

  /**
   * Deletes a conversation by ID from database and cascades to messages.
   */
  async deleteConversation(id: string): Promise<boolean> {
    const client = getTursoClient();
    if (client) {
      try {
        await ensureDatabaseTables();
        const res = await client.execute({
          sql: `DELETE FROM conversations WHERE id = ?`,
          args: [id],
        });
        await client.execute({
          sql: `DELETE FROM messages WHERE conversation_id = ?`,
          args: [id],
        });
        return res.rowsAffected > 0;
      } catch (err) {
        console.warn('Turso deleteConversation failed, falling back to memory:', err);
      }
    }

    // Fallback: in-memory
    return inMemoryConversations.delete(id);
  }

  /**
   * Adds a user or assistant message to a conversation.
   * Automatically creates conversation if it does not exist, and updates title on first user query.
   */
  async addMessage(
    convId: string,
    role: 'user' | 'assistant',
    content: string,
    sources?: SourceCitation[]
  ): Promise<ConversationMessage> {
    const now = new Date().toISOString();
    const msgId = `msg_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    const sourcesJson = sources && sources.length > 0 ? JSON.stringify(sources) : null;

    const client = getTursoClient();
    if (client) {
      try {
        await ensureDatabaseTables();
        // Check if conversation exists
        const convRes = await client.execute({
          sql: `SELECT id, title FROM conversations WHERE id = ?`,
          args: [convId],
        });

        if (convRes.rows.length === 0) {
          // Initialize conversation
          const title = content.substring(0, 36) || 'New Conversation';
          await client.execute({
            sql: `INSERT INTO conversations (id, title, created_at, updated_at) VALUES (?, ?, ?, ?)`,
            args: [convId, title, now, now],
          });
        } else {
          const currentTitle = String(convRes.rows[0].title);
          let newTitle = currentTitle;
          if ((currentTitle === 'New Conversation' || !currentTitle) && role === 'user') {
            newTitle = content.slice(0, 40) + (content.length > 40 ? '...' : '');
          }
          await client.execute({
            sql: `UPDATE conversations SET title = ?, updated_at = ? WHERE id = ?`,
            args: [newTitle, now, convId],
          });
        }

        // Insert message
        await client.execute({
          sql: `INSERT INTO messages (id, conversation_id, role, content, sources_json, created_at) VALUES (?, ?, ?, ?, ?, ?)`,
          args: [msgId, convId, role, content, sourcesJson, now],
        });

        return {
          id: msgId,
          role,
          content,
          sources,
          created_at: now,
        };
      } catch (err) {
        console.warn('Turso addMessage failed, falling back to memory:', err);
      }
    }

    // Fallback: in-memory
    let session = inMemoryConversations.get(convId);
    if (!session) {
      session = {
        id: convId,
        title: content.substring(0, 36) || 'New Conversation',
        created_at: now,
        updated_at: now,
        messages: [],
      };
      inMemoryConversations.set(convId, session);
    }

    const msg: ConversationMessage = {
      id: msgId,
      role,
      content,
      sources,
      created_at: now,
    };

    session.messages.push(msg);
    session.updated_at = now;

    if (session.title === 'New Conversation' && role === 'user') {
      session.title = content.slice(0, 40) + (content.length > 40 ? '...' : '');
    }

    return msg;
  }

  /**
   * Retrieves the recent messages sliding window for multi-turn conversational context.
   */
  async getRecentMessagesSlidingWindow(
    convId: string,
    limit: number = 6
  ): Promise<{ role: string; content: string }[]> {
    const client = getTursoClient();
    if (client) {
      try {
        await ensureDatabaseTables();
        const res = await client.execute({
          sql: `SELECT role, content FROM messages WHERE conversation_id = ? ORDER BY created_at DESC LIMIT ?`,
          args: [convId, limit],
        });

        // Reverse to maintain chronological order
        const chronological = [...res.rows].reverse();
        return chronological.map((r) => ({
          role: String(r.role),
          content: String(r.content),
        }));
      } catch (err) {
        console.warn('Turso getRecentMessagesSlidingWindow failed, falling back to memory:', err);
      }
    }

    // Fallback: in-memory
    const session = inMemoryConversations.get(convId);
    if (!session || !session.messages) return [];
    const slice = session.messages.slice(-limit);
    return slice.map((m) => ({
      role: m.role,
      content: m.content,
    }));
  }
}

export const serverlessConversationStore = new ConversationStore();
