import { NextRequest, NextResponse } from 'next/server';
import { serverlessConversationStore } from '@/lib/rag/conversationStore';

export async function GET() {
  const conversations = serverlessConversationStore.listConversations();
  return NextResponse.json({ conversations });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const title = body?.title || 'New Conversation';
    const id = serverlessConversationStore.createConversation(title);
    const session = serverlessConversationStore.getConversation(id);

    return NextResponse.json({
      id,
      title: session?.title || title,
      created_at: session?.created_at || new Date().toISOString(),
      updated_at: session?.updated_at || new Date().toISOString(),
      message_count: 0,
    });
  } catch (error: any) {
    return NextResponse.json(
      { detail: error.message || 'Failed to create conversation.' },
      { status: 500 }
    );
  }
}
