import { NextRequest, NextResponse } from 'next/server';
import { serverlessConversationStore } from '@/lib/rag/conversationStore';

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const convId = params.id;
    const session = await serverlessConversationStore.getConversation(convId);

    if (!session) {
      return NextResponse.json(
        { detail: `Conversation '${convId}' not found.` },
        { status: 404 }
      );
    }

    return NextResponse.json(session);
  } catch (error: any) {
    return NextResponse.json(
      { detail: error.message || 'Failed to fetch conversation.' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const convId = params.id;
    const deleted = await serverlessConversationStore.deleteConversation(convId);

    if (!deleted) {
      return NextResponse.json(
        { detail: `Conversation '${convId}' not found.` },
        { status: 404 }
      );
    }

    return NextResponse.json({
      message: `Conversation '${convId}' deleted successfully.`,
    });
  } catch (error: any) {
    return NextResponse.json(
      { detail: error.message || 'Failed to delete conversation.' },
      { status: 500 }
    );
  }
}
