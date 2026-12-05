import os
import tempfile
import shutil
from pathlib import Path
from typing import List

from fastapi import FastAPI, UploadFile, File, Form, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse, FileResponse
from pydantic import BaseModel
from dotenv import load_dotenv

from reviewers.llm_client import LLMClient
from orchestrator import ReviewOrchestrator

# Load .env from backend/ or workspace root
load_dotenv()
load_dotenv(Path(__file__).resolve().parent.parent / ".env")

app = FastAPI(title="AI Code Reviewer API")

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, restrict this to the frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

GEMINI_MODEL = os.environ.get("GEMINI_MODEL", "gemini-2.5-flash")

def get_llm_client():
    try:
        return LLMClient(model=GEMINI_MODEL)
    except Exception as e:
        print(f"Failed to initialize LLM client: {e}")
        return None

def remove_sandbox(sandbox_dir: str):
    try:
        shutil.rmtree(sandbox_dir)
        print(f"Sandbox removed: {sandbox_dir}")
    except Exception as e:
        print(f"Failed to remove sandbox {sandbox_dir}: {e}")

@app.post("/api/review")
async def review_files(
    files: List[UploadFile] = File(...),
    max_attempts: int = Form(3),
    background_tasks: BackgroundTasks = BackgroundTasks()
):
    llm_client = get_llm_client()
    if not llm_client:
        return JSONResponse(status_code=500, content={"error": "LLM client configuration failed."})

    sandbox = Path(tempfile.mkdtemp(prefix="ai_review_"))
    
    # Save uploaded files into the sandbox
    file_names = []
    original_contents = {}
    for uploaded_file in files:
        safe_name = Path(uploaded_file.filename or "untitled.py").name
        file_path = sandbox / safe_name
        content = await uploaded_file.read()
        file_path.write_bytes(content)
        file_names.append(safe_name)
        original_contents[safe_name] = content.decode("utf-8", errors="replace")
        
    orchestrator = ReviewOrchestrator(
        sandbox_dir=str(sandbox),
        llm_client=llm_client,
        max_attempts=max_attempts
    )

    try:
        result = orchestrator.run(file_names)
        
        enhanced_files = []
        for f in result.get("files", []):
            f_path_abs = sandbox / f["path"]
            patched_content = None
            if f.get("patched") and f_path_abs.exists():
                patched_content = f_path_abs.read_text(encoding="utf-8")
            
            enhanced_files.append({
                "path": f["path"],
                "before": f["before"],
                "after": f["after"],
                "diff": f["diff"],
                "patched": f["patched"],
                "llm_responses": f["llm_responses"],
                "attempts": f["attempts"],
                "original_content": original_contents.get(f["path"]),
                "patched_content": patched_content
            })
            
        final_response = {
            "final_status": result.get("final_status"),
            "attempts": result.get("attempts"),
            "metrics": result.get("metrics"),
            "files": enhanced_files
        }
        
        # Cleanup sandbox after request logic
        background_tasks.add_task(remove_sandbox, str(sandbox))
        
        return JSONResponse(content=final_response)
        
    except Exception as e:
        background_tasks.add_task(remove_sandbox, str(sandbox))
        return JSONResponse(status_code=500, content={"error": str(e)})

@app.get("/")
def health_check():
    return {"status": "ok", "message": "AI Code Reviewer API is running"}
