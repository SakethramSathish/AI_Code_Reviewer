import os
import json
from pathlib import Path
from typing import List, Dict, Any

from reviewers.tools import run_flake8_text, run_mypy_text
from reviewers.patcher import apply_patch, rollback_backup

class ReviewOrchestrator:
    def __init__(self, sandbox_dir: str, llm_client=None, max_attempts: int=3):
        self.sandbox = Path(sandbox_dir)
        self.llm = llm_client
        self.max_attempts = max_attempts

    def _read_file(self, fname: str) -> str:
        return (self.sandbox / fname).read_text(encoding="utf-8")
    
    def _run_static(self, fname: str) -> Dict[str, Any]:
        content = self._read_file(fname)
        f1 = run_flake8_text(content, filename=fname, workdir=str(self.sandbox))
        my = run_mypy_text(content, filename=fname, workdir=str(self.sandbox))
        return {"flake8": f1, "mypy": my}
    

    def run(self, filenames: List[str]) -> Dict[str, Any]:
        files_state=[]
        #Initial Run
        for f in filenames:
            before = self._run_static(f)
            files_state.append({
                "path": f,
                "before": before,
                "after": None,
                "llm_responses": [],
                "diff": None,
                "patched": False
            })

        #Per-File Iterative Loop
        for fstate in files_state:
            fname = fstate["path"]
            attempts = 0
            while attempts < self.max_attempts:
                attempts += 1
                #Call LLM
                if self.llm is None:
                    #No LLM available: break
                    fstate["llm_responses"].append({"error": "No LLM Client configured."})
                    break

                content = self._read_file(fname)
                static_reports = self._run_static(fname)
                resp = self.llm.review(fname, content, static_reports)
                fstate["llm_responses"].insert(0, resp) #Latest First

                #Parse LLM JSON for 'patch'
                parsed = resp.get("json")
                if not parsed or parsed.get("patch") is None:
                    #No patch proposed -> Stop
                    break
                new_content = parsed.get("patch")

                #Apply patch
                apply_ret = apply_patch(str(self.sandbox / fname), new_content, backup=True)
                fstate["diff"] = apply_ret.get("diff")
                fstate["patched"] = apply_ret.get("applied", False)

                #Re-run static
                after = self._run_static(fname)
                fstate["after"] = after
                #Decide if improved: Simple heuristic - fewer flake8 issues
                before_count = len(fstate["before"]["flake8"]["issues"])
                after_count = len(after["flake8"]["issues"])
                if after_count < before_count:
                    #Improvement - Accept and Break
                    break
                else:
                    #No Improvement - Rollback and Continue loop
                    rollback_backup(str(self.sandbox / fname))

            fstate["attempts"] = attempts

        metrics = {"files": len(files_state)}
        patched_files = []
        for f in files_state:
            if f.get("patched"):
                patched_files.append(str(self.sandbox / f["path"]))
        return {
            "final_status": "done",
            "attempts": sum(f.get("attempts", 0) for f in files_state),
            "metrics": metrics,
            "files": files_state,
            "patched_files": patched_files
        }
