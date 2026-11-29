export interface SourceCitation {
  document_name: string;
  page_number?: number;
  chunk_id: string;
  content: string;
  relevant_passage?: string;
  similarity_score: number;
}

export interface ChatMessage {
  id?: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  sources?: SourceCitation[];
  created_at?: string;
}

export interface ChatResponse {
  conversation_id: string;
  message: string;
  sources: SourceCitation[];
  retrieval_count: number;
  model_used: string;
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

export interface ConversationSummary {
  id: string;
  title: string;
  created_at: string;
  updated_at: string;
  message_count: number;
}

export interface HealthResponse {
  status: string;
  environment: string;
  llm_configured: boolean;
  model_name: string;
  vector_db_status: string;
  total_indexed_documents: number;
  total_indexed_chunks: number;
  database_status: string;
}

export interface SentimentResult {
  label: 'POSITIVE' | 'NEGATIVE' | 'NEUTRAL';
  confidence_score?: number;
  reasoning?: string;
}

export interface SentimentComparisonResponse {
  input_text: string;
  zero_shot: SentimentResult;
  few_shot: SentimentResult;
  ground_truth?: string;
  analysis: string;
}

export interface MathProblemResponse {
  problem: string;
  direct_answer: string;
  chain_of_thought_steps: string[];
  final_verified_answer: string;
  comparison: string;
}

export interface ExtractedEntity {
  person_or_organization?: string | null;
  role_or_title?: string | null;
  technologies_mentioned: string[];
  metrics_or_numbers: Record<string, any>;
  recommended_action?: string | null;
  confidence_level?: string | null;
}

export interface JsonExtractionResponse {
  raw_input: string;
  structured_data: ExtractedEntity;
  validation_status: string;
  missing_fields: string[];
}
