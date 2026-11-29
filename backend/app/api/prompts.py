"""
Prompt Engineering Lab API (AI-2 Milestone).
Exposes dedicated endpoints demonstrating:
1. Zero-shot vs Few-shot Sentiment Classification
2. Chain-of-Thought (CoT) Mathematical Reasoning
3. Structured JSON Extraction with Schema Validation
"""

from fastapi import APIRouter
from app.models.schemas import (
    SentimentRequest,
    SentimentComparisonResponse,
    MathProblemRequest,
    MathProblemResponse,
    JsonExtractionRequest,
    JsonExtractionResponse
)
from app.prompts.exercises import (
    run_sentiment_exercise,
    run_math_exercise,
    run_json_extraction_exercise
)

router = APIRouter(prefix="/api/prompts", tags=["Prompt Engineering Lab (AI-2)"])

@router.post("/sentiment", response_model=SentimentComparisonResponse)
async def evaluate_sentiment(request: SentimentRequest):
    """
    AI-2 Exercise 1: Demonstrates Zero-Shot vs Few-Shot Sentiment Classification
    on complex, sarcastic, or domain-specific technical feedback.
    """
    return run_sentiment_exercise(request.text)

@router.post("/math", response_model=MathProblemResponse)
async def solve_math_problem(request: MathProblemRequest):
    """
    AI-2 Exercise 2: Demonstrates Chain-of-Thought (CoT) intermediate reasoning
    vs direct answering on multi-step arithmetic/capacity planning problems.
    """
    return run_math_exercise(request.problem)

@router.post("/json-extract", response_model=JsonExtractionResponse)
async def extract_structured_json(request: JsonExtractionRequest):
    """
    AI-2 Exercise 3: Demonstrates Structured JSON extraction into a Pydantic schema
    with validation status and missing-field auditing.
    """
    return run_json_extraction_exercise(request.unstructured_text)
