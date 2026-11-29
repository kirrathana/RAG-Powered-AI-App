import { NextResponse } from 'next/server';
import { serverlessVectorStore } from '@/lib/rag/vectorStore';

export async function GET() {
  const documents = serverlessVectorStore.listDocuments();
  const totalChunks = serverlessVectorStore.getTotalChunks();

  return NextResponse.json({
    total_documents: documents.length,
    total_chunks: totalChunks,
    documents,
  });
}
