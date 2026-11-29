import { createClient, Client } from '@libsql/client';

let tursoClient: Client | null = null;
let initPromise: Promise<void> | null = null;

/**
 * Returns a singleton LibSQL client connected to Turso if configured.
 * Checks TURSO_DATABASE_URL (or LIBSQL_URL, TURSO_DB_URL) and TURSO_AUTH_TOKEN.
 */
export function getTursoClient(): Client | null {
  if (tursoClient) return tursoClient;

  const url = process.env.TURSO_DATABASE_URL || process.env.LIBSQL_URL || process.env.TURSO_DB_URL;
  const authToken = process.env.TURSO_AUTH_TOKEN || process.env.LIBSQL_AUTH_TOKEN;

  if (!url) {
    return null;
  }

  try {
    tursoClient = createClient({
      url,
      authToken,
    });
    return tursoClient;
  } catch (err) {
    console.warn('Failed to initialize Turso LibSQL client:', err);
    return null;
  }
}

/**
 * Lazily creates conversations, messages, and documents tables on Turso if not present.
 */
export async function ensureDatabaseTables(): Promise<void> {
  const client = getTursoClient();
  if (!client) return;

  if (!initPromise) {
    initPromise = (async () => {
      try {
        await client.batch([
          `CREATE TABLE IF NOT EXISTS conversations (
            id TEXT PRIMARY KEY,
            title TEXT NOT NULL,
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL
          );`,
          `CREATE TABLE IF NOT EXISTS messages (
            id TEXT PRIMARY KEY,
            conversation_id TEXT NOT NULL,
            role TEXT NOT NULL,
            content TEXT NOT NULL,
            sources_json TEXT,
            created_at TEXT NOT NULL,
            FOREIGN KEY (conversation_id) REFERENCES conversations(id) ON DELETE CASCADE
          );`,
          `CREATE INDEX IF NOT EXISTS idx_messages_conv ON messages(conversation_id);`,
          `CREATE TABLE IF NOT EXISTS documents (
            id TEXT PRIMARY KEY,
            filename TEXT NOT NULL,
            page_count INTEGER NOT NULL,
            chunk_count INTEGER NOT NULL,
            file_size_bytes INTEGER NOT NULL,
            created_at TEXT NOT NULL,
            chunk_ids_json TEXT NOT NULL
          );`
        ]);
      } catch (err) {
        console.warn('Failed to verify/create database tables on Turso:', err);
      }
    })();
  }

  await initPromise;
}
