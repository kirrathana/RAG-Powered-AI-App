import { NextResponse } from 'next/server';
import { serverlessVectorStore } from '@/lib/rag/vectorStore';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const documents = await serverlessVectorStore.listDocuments();
    const totalChunks = await serverlessVectorStore.getTotalChunks();

    return NextResponse.json({
      total_documents: documents.length,
      total_chunks: totalChunks,
      documents,
    });
  } catch (error: any) {
    return NextResponse.json(
      { detail: error.message || 'Failed to list documents.' },
      { status: 500 }
    );
  }
}
