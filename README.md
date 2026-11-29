# Nexus AI – Intelligent Knowledge Assistant
> *"Your Knowledge. Connected. Understood."*

Nexus AI is an enterprise-grade, document-grounded conversational AI web application engineered for high-precision technical information retrieval and synthesized reasoning. Rather than acting as a generic chatbot or thin LLM wrapper, Nexus AI retrieves verified facts from actual proprietary documents using Retrieval-Augmented Generation (RAG) before formulating answers through Groq-accelerated foundation models.

---

## 1. Internship Milestone Integration Summary

This application was developed as a comprehensive AI internship capstone project uniting four core milestones:

| Milestone | Capability | Concrete Implementation Evidence |
|---|---|---|
| **AI-1** | **LLM API Integration** | Groq LPU API integration (`openai/gpt-oss-20b`), multi-turn conversational memory with SQLite, sliding-window context management (6 messages / 3 turns), custom system instructions, rate-limit fallback, and 45s timeout protection. |
| **AI-2** | **Prompt Engineering** | Three dedicated exercises in the interactive Prompt Lab: (1) Zero-shot vs. Few-shot sentiment on sarcastic technical feedback, (2) Chain-of-Thought (CoT) multi-step RAG operating cost problem, and (3) Structured JSON extraction into a Pydantic schema with missing-field auditing. |
| **AI-3** | **Retrieval-Augmented Generation** | 8 technical documents (~16 pages) in `backend/knowledge_base/` (Markdown & PDF), PyMuPDF extraction, 600-token chunks with 100-token overlap, Sentence Transformers `all-MiniLM-L6-v2` embeddings, persistent ChromaDB vector store, \(\ge 0.35\) cosine threshold filtering, and page-level source citations. |
| **AI-4** | **AI Web Application Development & CodeLens Reviewer** | Production Next.js 14 App Router with TypeScript and Tailwind CSS, featuring an obsidian and rose/magenta glowing glassmorphism dashboard, unified Vercel Serverless & FastAPI architectures, full loading/error handling, and the integrated **CodeLens AI Code Reviewer** (vulnerability detection, severity scoring, and production refactoring). |

---

## 2. System Architecture

```mermaid
flowchart TD
    subgraph Client ["Frontend (Next.js 14 + Tailwind CSS)"]
        UI["Dark Glassmorphism Interface"]
        ChatTab["Chat Workspace"]
        KBTab["Knowledge Base Manager"]
        PromptTab["Prompt Lab (AI-2)"]
        ReviewerTab["Code Reviewer (AI-4)"]
        SettingsTab["Settings & Benchmarks"]
    end

    subgraph API ["Backend API (FastAPI + Uvicorn)"]
        Router["FastAPI REST Endpoints"]
        HealthAPI["/api/health"]
        ChatAPI["/api/chat"]
        DocsAPI["/api/documents"]
        ConvAPI["/api/conversations"]
        PromptAPI["/api/prompts"]
        ReviewAPI["/api/code/review"]
    end

    subgraph RAG ["Nexus RAG Subsystem"]
        Loader["PyMuPDF Document Loader"]
        Chunker["Semantic Chunker (600/100 tokens)"]
        Embedder["SentenceTransformer: all-MiniLM-L6-v2"]
        VectorDB[("ChromaDB Persistent Store")]
        Retriever["Cosine Similarity Filter (Score >= 0.35)"]
    end

    subgraph LLM ["Inference Acceleration"]
        GroqClient["Groq LPU Engine (openai/gpt-oss-20b)"]
        MemoryMgr["Sliding Window Memory (SQLite)"]
        Prompter["Engineered System Prompt & Guardrails"]
    end

    UI --> Router
    Router --> HealthAPI & ChatAPI & DocsAPI & ConvAPI & PromptAPI
    DocsAPI --> Loader --> Chunker --> Embedder --> VectorDB
    ChatAPI --> Retriever
    VectorDB --> Retriever
    Retriever --> Prompter
    MemoryMgr --> Prompter
    Prompter --> GroqClient
    GroqClient --> ChatAPI
```

---

## 3. RAG vs. Without RAG Benchmark

A primary evaluation requirement is proving that Nexus AI retrieves and reasons over proprietary technical specifications rather than relying on generic model hallucinations.

| Benchmark Criterion | Without RAG (Generic LLM) | Nexus AI (With Grounded RAG) |
|---|---|---|
| **Chunk Overlap Specification** | Guesses 10-20% or 50 tokens | **100 tokens** (Cited from `03_retrieval_augmented_generation.pdf`, Page 2) |
| **Embedding Architecture** | Guesses OpenAI Ada / text-embedding-3 | **all-MiniLM-L6-v2 (384-D)** (Cited from `05_text_embeddings_and_similarity_metrics.pdf`, Page 1) |
| **Required Metadata Fields** | Guesses generic title, author, date | **document_name, page_number, chunk_id** (Cited from `03_retrieval_augmented_generation.pdf`, Page 2) |
| **Retrieval Score Threshold** | Hallucinates 0.80 or 0.70 | **0.35 Cosine Similarity** (Cited from `08_rag_evaluation_and_hallucination_prevention.pdf`, Page 1) |
| **Citation Verifiability** | Fabricates nonexistent URLs or books | **100.0% Exact document name, page, and chunk score** |
| **Out-of-Domain Refusal** | Hallucinates speculative answers | **100.0% Deterministic Refusal Triggered** |

---

## 4. Technology Stack

### Frontend
- **Framework:** Next.js 14 (App Router)
- **Language:** TypeScript 5
- **Styling:** Tailwind CSS with custom obsidian & glowing glassmorphism theme
- **Icons:** Lucide React
- **Markdown Rendering:** React Markdown with GitHub Flavored Markdown (remark-gfm)

### Backend
- **Framework:** FastAPI with Uvicorn (ASGI)
- **Data Validation:** Pydantic V2 & Pydantic Settings
- **Relational Persistence:** SQLite with foreign keys & cascading deletions
- **Document Ingestion:** PyMuPDF (`fitz`) for PDF page extraction & ReportLab for PDF compilation

### AI & Retrieval Subsystems
- **Vector Database:** ChromaDB 0.5.23 (Persistent DuckDB/SQLite + HNSW cosine vector index)
- **Embedding Model:** `sentence-transformers/all-MiniLM-L6-v2` (384 dimensions, \(L_2\)-normalized)
- **LLM Inference:** Groq Cloud LPU SDK (default `openai/gpt-oss-20b`, fallback `llama-3.3-70b-versatile`)
- **Memory Strategy:** Sliding-window context management (last 6 messages / 3 user-assistant turns)

---

## 5. Project Directory Structure

```
Nexus-AI/
├── backend/
│   ├── app/
│   │   ├── main.py                  # FastAPI Application Entry & CORS
│   │   ├── config.py                # Environment Configuration & Settings
│   │   ├── api/
│   │   │   ├── health.py            # System Diagnostics & Telemetry
│   │   │   ├── chat.py              # Conversational RAG Inference Endpoint
│   │   │   ├── documents.py         # PDF/MD Upload, Ingest, List & Delete
│   │   │   ├── conversations.py     # SQLite Session History CRUD
│   │   │   └── prompts.py           # AI-2 Prompt Engineering Benchmark API
│   │   ├── rag/
│   │   │   ├── loader.py            # PyMuPDF Multi-Page Text Extractor
│   │   │   ├── chunker.py           # Token-Aware Chunker (600/100 tokens)
│   │   │   ├── embeddings.py        # SentenceTransformer Embedder
│   │   │   ├── vector_store.py      # ChromaDB Client & Collection CRUD
│   │   │   ├── retriever.py         # Semantic Dense Search (Threshold >= 0.35)
│   │   │   └── generator.py         # Groq LLM Grounded Answer Generator
│   │   ├── prompts/
│   │   │   ├── system_prompt.py     # 10 Grounding Invariants & Few-Shot Demos
│   │   │   └── exercises.py         # AI-2 Prompt Engineering Lab Logic
│   │   ├── database/
│   │   │   └── conversation_manager.py # SQLite Multi-Turn Persistence
│   │   └── models/
│   │       └── schemas.py           # Pydantic Request & Response Models
│   │
│   ├── knowledge_base/              # 8 Original Technical Documents
│   │   ├── 01_intro_to_llms.md
│   │   ├── 02_prompt_engineering_fundamentals.md
│   │   ├── 03_retrieval_augmented_generation.md
│   │   ├── 04_vector_databases_and_semantic_search.md
│   │   ├── 05_text_embeddings_and_similarity_metrics.md
│   │   ├── 06_building_ai_applications_with_python.md
│   │   ├── 07_llm_api_integration.md
│   │   ├── 08_rag_evaluation_and_hallucination_prevention.md
│   │   └── pdfs/                    # Compiled Multi-Page PDFs
│   │
│   ├── tests/                       # Automated Test Suite
│   │   ├── test_ai1_llm_integration.py
│   │   ├── test_ai2_prompt_engineering.py
│   │   ├── test_ai3_rag_pipeline.py
│   │   └── test_api_endpoints.py
│   │
│   ├── generate_pdfs.py             # Compiles Markdown KB into Formatted PDFs
│   ├── ingest_knowledge_base.py     # End-to-End Vector Indexing Script
│   ├── run_evaluation.py            # Automated RAG Benchmark Runner
│   ├── requirements.txt             # Python Package Dependencies
│   └── .env.example
│
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   │   ├── layout.tsx           # Dark Theme & Metadata
│   │   │   ├── page.tsx             # Main App Orchestrator
│   │   │   └── globals.css          # Luxury Obsidian Glassmorphism Styling
│   │   ├── components/
│   │   │   ├── Sidebar.tsx          # Left Navigation & Session History
│   │   │   ├── TopBar.tsx           # Live Health & Telemetry Badges
│   │   │   ├── ChatWorkspace.tsx    # Conversational Thread & Citations
│   │   │   ├── KnowledgeBaseManager.tsx # PDF Drag-and-Drop & Document Table
│   │   │   ├── PromptLab.tsx        # AI-2 Prompt Engineering Playground
│   │   │   └── SettingsView.tsx     # System Parameters & Benchmark Table
│   │   ├── lib/
│   │   │   └── api.ts               # Type-Safe REST Client
│   │   └── types/
│   │       └── index.ts             # TypeScript Type Interfaces
│   ├── package.json
│   ├── tailwind.config.ts
│   └── next.config.mjs
│
├── docs/
│   ├── ASSIGNMENT_COMPLIANCE_REPORT.md
│   └── RAG_EVALUATION_REPORT.md
├── .gitignore
└── README.md
```

---

## 6. Local Setup and Installation

### Prerequisites
- Python 3.10, 3.11, or 3.12
- Node.js 18+ and npm
- Groq API Key (from [console.groq.com](https://console.groq.com))

### Step 1: Clone and Configure Environment
```bash
git clone <repository-url>
cd Nexus-AI
```

Create `backend/.env`:
```bash
cp backend/.env.example backend/.env
```
Edit `backend/.env` and insert your `GROQ_API_KEY`:
```env
GROQ_API_KEY=gsk_your_actual_groq_api_key_here
GROQ_MODEL=openai/gpt-oss-20b
```

### Step 2: Backend Setup
```bash
# Navigate to backend and create virtual environment
cd backend
python -m venv venv

# Activate virtual environment
# Windows:
.\venv\Scripts\activate
# Linux/macOS:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Compile PDFs and Ingest Technical Knowledge Base into ChromaDB
python generate_pdfs.py
python ingest_knowledge_base.py

# Start Backend Server
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```
The FastAPI server will be live at `http://localhost:8000` with Swagger docs at `http://localhost:8000/docs`.

### Step 3: Frontend Setup
Open a new terminal window:
```bash
cd frontend

# Install npm packages
npm install

# Start Next.js development server
npm run dev
```
Open your browser at `http://localhost:3000`.

---

## 7. Running Automated Tests

Nexus AI includes a comprehensive test suite verifying all four internship milestones:

```bash
cd backend
# Run all automated tests
pytest tests/ -v
```

### Test Coverage Highlights:
- `test_ai1_llm_integration.py`: Verifies multi-turn memory, sliding-window truncation (pruning messages > 6), and offline fallback resilience.
- `test_ai2_prompt_engineering.py`: Verifies zero-shot vs few-shot sentiment classification, CoT intermediate math steps, and structured JSON Pydantic validation.
- `test_ai3_rag_pipeline.py`: Verifies chunk overlap, metadata preservation, score threshold filtering (\(\ge 0.35\)), and out-of-domain refusal.
- `test_api_endpoints.py`: Verifies all FastAPI REST endpoints with `TestClient`.

---

## 8. Deployment Guide (Vercel-Only Architecture)

Both the Next.js frontend UI and all API backend routes deploy seamlessly onto **Vercel as a unified full-stack application**. No Render or external backend servers required.

### 1. Vercel Deployment Steps
1. Push the project repository to GitHub or GitLab.
2. In the [Vercel Dashboard](https://vercel.com), click **Add New Project** and import the repository.
3. Set the **Root Directory** to `frontend`.
4. In **Project Settings → Environment Variables**, add:
   - `GROQ_API_KEY`: Your secret Groq API key (`gsk_...`) — *Kept strictly server-side; never exposed to browser bundles*.
   - `GROQ_MODEL`: `openai/gpt-oss-20b` (or `llama-3.3-70b-versatile`).
   - `GROQ_FALLBACK_MODEL`: `llama-3.3-70b-versatile`.
   - *(Optional)* `UPSTASH_VECTOR_REST_URL` & `UPSTASH_VECTOR_REST_TOKEN`: For distributed external vector storage.
   - *(Optional)* `TURSO_DATABASE_URL` & `TURSO_AUTH_TOKEN`: For distributed serverless database persistence.
5. Click **Deploy**. Vercel will build the Next.js frontend and all 10 serverless API endpoints.
6. The deployed application communicates via same-origin relative URLs (`/api/...`), completely eliminating CORS and localhost URL issues.

### 2. Local Development Options
- **Unified Next.js Development:** Run `cd frontend && npm run dev` to run the full-stack application locally on `http://localhost:3000`.
- **Offline Python Backend:** Run `uvicorn app.main:app --reload` from `backend/` and `pytest backend/tests -v` to run offline Python tests and development.
