# RAW_COMPILER.AI — AI Code Reviewer

An AI-powered Python code reviewer and automated patcher built with **FastAPI**, **Flake8**, **Mypy**, **Google Gemini**, and a **Neo-Brutalist React + TypeScript + Tailwind CSS** frontend.

## Repository Structure

```text
AI Code Reviewer/
├── backend/
│   ├── main.py              # FastAPI API server (/ and /api/review)
│   ├── orchestrator.py      # Iterative static-analysis + LLM patch loop
│   ├── app.py               # Legacy Streamlit interface
│   ├── requirements.txt     # Python dependencies
│   ├── reviewers/
│   │   ├── llm_client.py    # Gemini LLM wrapper
│   │   ├── patcher.py       # Patch application, unified diff, and rollback
│   │   └── tools.py         # Flake8 and Mypy subprocess runners
│   └── testing/             # Sample Python scripts for testing
├── frontend/
│   ├── index.html           # Entry HTML with Google Fonts & FOUC-safe theme script
│   ├── package.json         # Frontend dependencies and scripts
│   ├── vite.config.ts       # Vite + Tailwind CSS v4 configuration
│   └── src/
│       ├── config/          # API configuration
│       ├── context/         # ThemeProvider (Light/Dark persistence)
│       ├── types/           # TypeScript interfaces for review responses
│       └── components/
│           ├── ui/          # Reusable Neo-Brutalist primitives (Button, Card, Badge, Tabs, Toast, ThemeToggle, Skeleton)
│           ├── Layout.tsx   # Sticky header, API health status, theme toggle
│           ├── Uploader.tsx # Drag-and-drop .py queue, max-attempts config, sample loader
│           ├── Dashboard.tsx# Review telemetrics and orchestration
│           └── DiffViewer.tsx # Side-by-side, unified diff, static issues, and AI analysis
├── .env.example             # Environment variable template
└── .gitignore
```

## Setup & Running Locally

### 1. Environment Variables

Copy `.env.example` to `.env` at the repository root and set your Gemini API key:

```env
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-2.5-flash
```

### 2. Backend (FastAPI)

From the repository root (using the existing `.venv` or a new Python 3.11+ virtual environment):

```powershell
# Install dependencies if needed
.venv\Scripts\pip install -r backend\requirements.txt

# Start the FastAPI server from backend/
cd backend
..\.venv\Scripts\uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

The API will be available at `http://127.0.0.1:8000` (`GET /` for health check, `POST /api/review` for code review).

### 3. Frontend (React + Vite)

```powershell
cd frontend
npm install
npm run dev
```

Open the URL printed by Vite (typically `http://localhost:5173`).

### 4. Build & Lint Verification

```powershell
cd frontend
npm run lint
npm run build
```
