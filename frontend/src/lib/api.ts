import {
  ChatResponse,
  DocumentInfo,
  ConversationSummary,
  HealthResponse,
  SentimentComparisonResponse,
  MathProblemResponse,
  JsonExtractionResponse
} from '@/types';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || '';

export async function fetchHealth(): Promise<HealthResponse> {
  const res = await fetch(`${API_BASE}/api/health`, { cache: 'no-store' });
  if (!res.ok) throw new Error(`Health check failed: ${res.statusText}`);
  return res.json();
}

export async function sendChatMessage(message: string, conversationId?: string): Promise<ChatResponse> {
  const res = await fetch(`${API_BASE}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message, conversation_id: conversationId }),
  });
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.detail || `Chat request failed: ${res.statusText}`);
  }
  return res.json();
}

export async function fetchConversations(): Promise<ConversationSummary[]> {
  const res = await fetch(`${API_BASE}/api/conversations`, { cache: 'no-store' });
  if (!res.ok) throw new Error('Failed to fetch conversations');
  const data = await res.json();
  return data.conversations || [];
}

export async function fetchConversationDetail(convId: string) {
  const res = await fetch(`${API_BASE}/api/conversations/${convId}`, { cache: 'no-store' });
  if (!res.ok) throw new Error('Failed to fetch conversation detail');
  return res.json();
}

export async function createConversation(title: string = 'New Conversation'): Promise<ConversationSummary> {
  const res = await fetch(`${API_BASE}/api/conversations`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title }),
  });
  if (!res.ok) throw new Error('Failed to create conversation');
  return res.json();
}

export async function deleteConversation(convId: string): Promise<void> {
  const res = await fetch(`${API_BASE}/api/conversations/${convId}`, { method: 'DELETE' });
  if (!res.ok) throw new Error('Failed to delete conversation');
}

export async function fetchDocuments(): Promise<{ total_documents: number; total_chunks: number; documents: DocumentInfo[] }> {
  const res = await fetch(`${API_BASE}/api/documents`, { cache: 'no-store' });
  if (!res.ok) throw new Error('Failed to fetch documents');
  return res.json();
}

export async function uploadDocument(file: File) {
  const formData = new FormData();
  formData.append('file', file);
  const res = await fetch(`${API_BASE}/api/documents/upload`, {
    method: 'POST',
    body: formData,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || 'Upload failed');
  }
  return res.json();
}

export async function deleteDocument(docId: string) {
  const res = await fetch(`${API_BASE}/api/documents/${encodeURIComponent(docId)}`, {
    method: 'DELETE',
  });
  if (!res.ok) throw new Error('Delete document failed');
  return res.json();
}

// AI-2 Prompt Engineering Lab API Calls
export async function runSentimentBenchmark(text: string): Promise<SentimentComparisonResponse> {
  const res = await fetch(`${API_BASE}/api/prompts/sentiment`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text }),
  });
  if (!res.ok) throw new Error('Sentiment benchmark failed');
  return res.json();
}

export async function runMathBenchmark(problem: string): Promise<MathProblemResponse> {
  const res = await fetch(`${API_BASE}/api/prompts/math`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ problem }),
  });
  if (!res.ok) throw new Error('Math benchmark failed');
  return res.json();
}

export async function runJsonExtractionBenchmark(unstructured_text: string): Promise<JsonExtractionResponse> {
  const res = await fetch(`${API_BASE}/api/prompts/json-extract`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ unstructured_text }),
  });
  if (!res.ok) throw new Error('JSON extraction benchmark failed');
  return res.json();
}

// AI-4 CodeLens Code Reviewer API Call
export async function submitCodeReview(payload: {
  code: string;
  language: string;
  model?: string;
  focusArea?: string;
}) {
  const res = await fetch(`${API_BASE}/api/code/review`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      code: payload.code,
      language: payload.language,
      model: payload.model,
      focus_area: payload.focusArea || 'all',
    }),
  });
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.detail || errorData.error || `Code review failed: ${res.statusText}`);
  }
  return res.json();
}

