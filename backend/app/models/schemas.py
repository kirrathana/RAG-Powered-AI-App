from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field
from datetime import datetime

class SourceCitation(BaseModel):
    document_name: str
    page_number: Optional[int] = 1
    chunk_id: str
    content: str
    similarity_score: float

class ChatMessage(BaseModel):
    id: Optional[str] = None
    role: str = Field(..., pattern="^(user|assistant|system)$")
    content: str
    sources: Optional[List[SourceCitation]] = None
    created_at: Optional[str] = None

class ChatRequest(BaseModel):
    conversation_id: Optional[str] = None
    message: str = Field(..., min_length=1, max_length=4000)

class ChatResponse(BaseModel):
    conversation_id: str
    message: str
    sources: List[SourceCitation] = []
    retrieval_count: int = 0
    model_used: str

class DocumentInfo(BaseModel):
    id: str
    filename: str
    page_count: int
    chunk_count: int
    file_size_bytes: int
    created_at: str
    status: str = "indexed"

class DocumentListResponse(BaseModel):
    total_documents: int
    total_chunks: int
    documents: List[DocumentInfo]

class DocumentUploadResponse(BaseModel):
    message: str
    document_id: str
    filename: str
    chunks_created: int
    page_count: int

class ConversationSummary(BaseModel):
    id: str
    title: str
    created_at: str
    updated_at: str
    message_count: int

class ConversationListResponse(BaseModel):
    conversations: List[ConversationSummary]

class ConversationDetailResponse(BaseModel):
    id: str
    title: str
    created_at: str
    updated_at: str
    messages: List[ChatMessage]

class ConversationCreateRequest(BaseModel):
    title: Optional[str] = "New Conversation"

class HealthResponse(BaseModel):
    status: str
    environment: str
    llm_configured: bool
    model_name: str
    vector_db_status: str
    total_indexed_documents: int
    total_indexed_chunks: int
    database_status: str

# AI-2 Prompt Engineering Schemas
class SentimentRequest(BaseModel):
    text: str
    method: str = Field(default="both", pattern="^(zero_shot|few_shot|both)$")

class SentimentResult(BaseModel):
    label: str  # POSITIVE, NEGATIVE, NEUTRAL
    confidence_score: Optional[float] = None
    reasoning: Optional[str] = None

class SentimentComparisonResponse(BaseModel):
    input_text: str
    zero_shot: SentimentResult
    few_shot: SentimentResult
    ground_truth: Optional[str] = None
    analysis: str

class MathProblemRequest(BaseModel):
    problem: str
    method: str = Field(default="both", pattern="^(direct|chain_of_thought|both)$")

class MathProblemResponse(BaseModel):
    problem: str
    direct_answer: str
    chain_of_thought_steps: List[str]
    final_verified_answer: str
    comparison: str

class JsonExtractionRequest(BaseModel):
    unstructured_text: str

class ExtractedEntity(BaseModel):
    person_or_organization: Optional[str] = None
    role_or_title: Optional[str] = None
    technologies_mentioned: List[str] = []
    metrics_or_numbers: Dict[str, Any] = {}
    recommended_action: Optional[str] = None
    confidence_level: Optional[str] = None

class JsonExtractionResponse(BaseModel):
    raw_input: str
    structured_data: ExtractedEntity
    validation_status: str
    missing_fields: List[str]

# AI-4 CodeLens Code Reviewer Schemas
class CodeReviewRequest(BaseModel):
    code: str = Field(..., min_length=5, max_length=25000)
    language: str = Field(..., min_length=1, max_length=30)
    model: Optional[str] = None
    focus_area: Optional[str] = Field(default="all", pattern="^(all|security|performance|bugs|clean_code)$")

class CodeIssueSchema(BaseModel):
    id: str
    title: str
    severity: str  # Critical, High, Medium, Low, Info
    category: str  # bug, security, performance, maintainability, style
    line_number: Optional[str] = None
    explanation: str
    recommendation: str
    corrected_snippet: Optional[str] = None

class ReviewMetricsSchema(BaseModel):
    quality_score: int
    critical_count: int
    high_count: int
    medium_count: int
    low_count: int
    clean_checks_count: int

class CodeReviewResponse(BaseModel):
    id: str
    language: str
    summary: str
    metrics: ReviewMetricsSchema
    issues: List[CodeIssueSchema]
    security_notes: str
    performance_notes: str
    full_refactored_code: Optional[str] = None
    improvements: Optional[List[str]] = []
    complexity: Optional[Dict[str, Any]] = None
    correction_required: Optional[bool] = False
    raw_markdown: str
    model_used: str

