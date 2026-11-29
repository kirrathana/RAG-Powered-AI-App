import { NextResponse } from 'next/server';
import { serverlessVectorStore } from '@/lib/rag/vectorStore';
import { serverlessConversationStore } from '@/lib/rag/conversationStore';

export const dynamic = 'force-dynamic';

export async function GET() {
  const apiKey = process.env.GROQ_API_KEY;
  const hasApiKey = Boolean(apiKey && apiKey !== 'your_groq_api_key_here' && apiKey.length > 10);
  const totalChunks = await serverlessVectorStore.getTotalChunks();
  const docs = await serverlessVectorStore.listDocuments();
  const convs = await serverlessConversationStore.listConversations();

  const hasTurso = Boolean(
    process.env.TURSO_DATABASE_URL || process.env.LIBSQL_URL || process.env.TURSO_DB_URL
  );
  const hasUpstash = Boolean(
    process.env.UPSTASH_VECTOR_REST_URL && process.env.UPSTASH_VECTOR_REST_TOKEN
  );

  return NextResponse.json({
    status: 'operational',
    environment: process.env.NODE_ENV || 'production',
    llm_configured: hasApiKey,
    model_name: process.env.GROQ_MODEL || 'openai/gpt-oss-20b',
    total_indexed_documents: docs.length,
    total_indexed_chunks: totalChunks,
    database_status: hasTurso ? 'Turso LibSQL (Connected)' : 'In-Memory Development Fallback',
    vector_db_status: hasUpstash
      ? 'Upstash Vector (384-D / Cosine)'
      : 'Bundled Seed Vector Store (384-D / all-MiniLM-L6-v2)',
    diagnostics: {
      llm: {
        provider: 'Groq Cloud',
        primary_model: process.env.GROQ_MODEL || 'openai/gpt-oss-20b',
        fallback_model: process.env.GROQ_FALLBACK_MODEL || 'llama-3.3-70b-versatile',
        status: hasApiKey ? 'authenticated' : 'fallback-mode',
      },
      vector_database: {
        type: hasUpstash ? 'Upstash Vector REST' : 'Seed Store (384-D)',
        total_chunks: totalChunks,
        total_documents: docs.length,
        status: `healthy (${totalChunks} chunks indexed across ${docs.length} documents)`,
      },
      persistence: {
        type: hasTurso ? 'Turso (LibSQL Database)' : 'In-Memory Fallback',
        active_conversations: convs.length,
        status: `healthy (${convs.length} active conversations)`,
      },
    },
  });
}
