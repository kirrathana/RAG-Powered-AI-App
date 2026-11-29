import { NextRequest, NextResponse } from 'next/server';
import { serverlessConversationStore } from '@/lib/rag/conversationStore';

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const convId = params.id;
  const session = serverlessConversationStore.getConversation(convId);

  if (!session) {
    return NextResponse.json(
      { detail: `Conversation '${convId}' not found.` },
      { status: 404 }
    );
  }

  return NextResponse.json(session);
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const convId = params.id;
  const deleted = serverlessConversationStore.deleteConversation(convId);

  if (!deleted) {
    return NextResponse.json(
      { detail: `Conversation '${convId}' not found.` },
      { status: 404 }
    );
  }

  return NextResponse.json({
    message: `Conversation '${convId}' deleted successfully.`,
  });
}
