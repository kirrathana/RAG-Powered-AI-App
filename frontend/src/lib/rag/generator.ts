import Groq from 'groq-sdk';
import { RetrievedChunk, SourceCitation } from './types';
import { KHLYRO_SYSTEM_PROMPT, formatRagPrompt } from './prompts';

let groqClient: Groq | null = null;

function getGroqClient(): Groq | null {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey || apiKey === 'your_groq_api_key_here' || apiKey.length < 10) {
    return null;
  }
  if (!groqClient) {
    groqClient = new Groq({ apiKey });
  }
  return groqClient;
}

export async function generateGroundedAnswer(
  query: string,
  retrievedChunks: RetrievedChunk[],
  historyMessages: { role: string; content: string }[] = []
): Promise<{ answer: string; modelUsed: string; citations: SourceCitation[] }> {
  // Build citations from retrieved chunks
  const citations: SourceCitation[] = retrievedChunks.map((c) => ({
    document_name: c.document_name,
    page_number: c.page_number,
    chunk_id: c.chunk_id,
    content: c.content,
    relevant_passage: c.content.slice(0, 300) + (c.content.length > 300 ? '...' : ''),
    similarity_score: c.similarity_score,
  }));

  // Deterministic refusal protocol if no chunks passed the similarity threshold
  if (!retrievedChunks || retrievedChunks.length === 0) {
    const refusal =
      'Based on the AI Engineering Knowledge Base, the available documents do not contain sufficient information to answer your question.';
    return {
      answer: refusal,
      modelUsed: 'khlyro-deterministic-filter',
      citations: [],
    };
  }

  const client = getGroqClient();
  const primaryModel = process.env.GROQ_MODEL || 'openai/gpt-oss-20b';
  const fallbackModel = process.env.GROQ_FALLBACK_MODEL || 'llama-3.3-70b-versatile';

  const groundedPrompt = formatRagPrompt(retrievedChunks, query);

  const messages: any[] = [{ role: 'system', content: KHLYRO_SYSTEM_PROMPT }];

  for (const hist of historyMessages) {
    if (hist.role === 'user' || hist.role === 'assistant') {
      messages.push({ role: hist.role, content: hist.content });
    }
  }

  messages.push({ role: 'user', content: groundedPrompt });

  if (!client) {
    // Deterministic fallback response synthesizing the retrieved content
    const fallbackAnswer = generateFallbackAnswer(query, retrievedChunks);
    return {
      answer: fallbackAnswer,
      modelUsed: 'khlyro-serverless-grounded-engine',
      citations,
    };
  }

  try {
    const completion = await client.chat.completions.create({
      model: primaryModel,
      messages,
      temperature: 0.2,
      max_tokens: 2048,
      top_p: 0.9,
    });

    const answer = completion.choices[0]?.message?.content || 'No response generated.';
    return {
      answer,
      modelUsed: primaryModel,
      citations,
    };
  } catch (err: any) {
    console.warn(`Primary model (${primaryModel}) failed: ${err.message}. Retrying fallback...`);
    try {
      const fallbackCompletion = await client.chat.completions.create({
        model: fallbackModel,
        messages,
        temperature: 0.2,
        max_tokens: 2048,
      });
      const answer = fallbackCompletion.choices[0]?.message?.content || 'No response generated.';
      return {
        answer,
        modelUsed: fallbackModel,
        citations,
      };
    } catch (fallbackErr: any) {
      console.error('All Groq completion attempts failed:', fallbackErr);
      const offlineAnswer = generateFallbackAnswer(query, retrievedChunks);
      return {
        answer: offlineAnswer,
        modelUsed: 'khlyro-serverless-grounded-engine (offline fallback)',
        citations,
      };
    }
  }
}

function generateFallbackAnswer(query: string, chunks: RetrievedChunk[]): string {
  const top = chunks[0];
  return `Based on the AI Engineering Knowledge Base (${top.document_name}, Page ${top.page_number}):\n\n${top.content}\n\n**Source Reference:**\n- \`${top.document_name}\` (Page ${top.page_number})`;
}
