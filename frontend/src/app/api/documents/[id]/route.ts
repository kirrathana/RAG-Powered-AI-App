import { NextRequest, NextResponse } from 'next/server';
import { serverlessVectorStore } from '@/lib/rag/vectorStore';

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const docName = decodeURIComponent(params.id);
    const success = await serverlessVectorStore.deleteDocument(docName);

    if (!success) {
      return NextResponse.json(
        { detail: `Document '${docName}' not found.` },
        { status: 404 }
      );
    }

    return NextResponse.json({
      message: `Document '${docName}' successfully removed from vector store.`,
      document_name: docName,
    });
  } catch (error: any) {
    return NextResponse.json(
      { detail: error.message || 'Failed to delete document.' },
      { status: 500 }
    );
  }
}
