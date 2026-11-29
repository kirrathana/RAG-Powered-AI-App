import { NextRequest, NextResponse } from 'next/server';
import { computeEmbedding } from '@/lib/rag/embeddings';
import { serverlessVectorStore } from '@/lib/rag/vectorStore';
import { serverlessConversationStore } from '@/lib/rag/conversationStore';
import { generateGroundedAnswer } from '@/lib/rag/generator';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null);
    if (!body || !body.message || typeof body.message !== 'string' || !body.message.trim()) {
      return NextResponse.json(
        { detail: 'Message content cannot be empty.' },
        { status: 400 }
      );
    }

    const userQuery = body.message.trim();
    let convId = body.conversation_id;

    // 1. Resolve or initialize conversation session
    if (!convId) {
      convId = await serverlessConversationStore.createConversation(userQuery.slice(0, 36));
    } else {
      const existing = await serverlessConversationStore.getConversation(convId);
      if (!existing) {
        convId = await serverlessConversationStore.createConversation(userQuery.slice(0, 36));
      }
    }

    // 2. Compute 384-D query embedding
    const queryEmbedding = await computeEmbedding(userQuery);

    // 3. Retrieve relevant chunks (similarity >= 0.25 threshold)
    const retrievedChunks = await serverlessVectorStore.search(
      queryEmbedding,
      userQuery,
      4,
      0.25
    );

    // 4. Retrieve sliding window history (last 6 messages / 3 conversational turns)
    const history = await serverlessConversationStore.getRecentMessagesSlidingWindow(convId, 6);

    // 5. Generate grounded answer
    const { answer, modelUsed, citations } = await generateGroundedAnswer(
      userQuery,
      retrievedChunks,
      history
    );

    // 6. Persist user message and assistant response
    await serverlessConversationStore.addMessage(convId, 'user', userQuery);
    await serverlessConversationStore.addMessage(convId, 'assistant', answer, citations);

    return NextResponse.json({
      conversation_id: convId,
      message: answer,
      sources: citations,
      retrieval_count: citations.length,
      model_used: modelUsed,
    });
  } catch (error: any) {
    console.error('Chat endpoint error:', error);
    return NextResponse.json(
      { detail: error.message || 'Internal server error during chat processing.' },
      { status: 500 }
    );
  }
}
