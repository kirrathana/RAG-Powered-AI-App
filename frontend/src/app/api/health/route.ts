import { NextResponse } from 'next/server';
import { serverlessVectorStore } from '@/lib/rag/vectorStore';
import { serverlessConversationStore } from '@/lib/rag/conversationStore';

export async function GET() {
  const apiKey = process.env.GROQ_API_KEY;
  const hasApiKey = Boolean(apiKey && apiKey !== 'your_groq_api_key_here' && apiKey.length > 10);
  const totalChunks = serverlessVectorStore.getTotalChunks();
  const docs = serverlessVectorStore.listDocuments();
  const convs = serverlessConversationStore.listConversations();

  return NextResponse.json({
    status: 'operational',
    environment: process.env.NODE_ENV || 'production',
    llm: {
      provider: 'Groq Cloud',
      primary_model: process.env.GROQ_MODEL || 'openai/gpt-oss-20b',
      fallback_model: process.env.GROQ_FALLBACK_MODEL || 'llama-3.3-70b-versatile',
      api_key_configured: hasApiKey,
      status: hasApiKey ? 'authenticated' : 'fallback-mode',
    },
    vector_database: {
      type: 'VectorStore (384-D / all-MiniLM-L6-v2)',
      total_chunks: totalChunks,
      total_documents: docs.length,
      status: `healthy (${totalChunks} chunks indexed across ${docs.length} documents)`,
    },
    persistence: {
      type: 'Durable Serverless Memory / Managed KV',
      active_conversations: convs.length,
      status: `healthy (${convs.length} active conversations)`,
    },
  });
}
