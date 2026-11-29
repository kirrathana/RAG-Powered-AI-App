export interface ChunkMetadata {
  document_name: string;
  page_number: number;
  chunk_id: string;
  source_path?: string;
  [key: string]: any;
}

export interface DocumentChunk {
  id: string;
  content: string;
  metadata: ChunkMetadata;
  embedding: number[];
}

export interface RetrievedChunk {
  document_name: string;
  page_number: number;
  chunk_id: string;
  content: string;
  similarity_score: number;
}

export interface SourceCitation {
  document_name: string;
  page_number: number;
  chunk_id: string;
  content: string;
  relevant_passage?: string;
  similarity_score: number;
}

export interface DocumentInfo {
  id: string;
  filename: string;
  page_count: number;
  chunk_count: number;
  file_size_bytes: number;
  created_at: string;
  status: string;
}

export interface ConversationMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  sources?: SourceCitation[];
  created_at: string;
}

export interface ConversationSession {
  id: string;
  title: string;
  created_at: string;
  updated_at: string;
  messages: ConversationMessage[];
}

export interface ConversationSummary {
  id: string;
  title: string;
  created_at: string;
  updated_at: string;
  message_count: number;
}
