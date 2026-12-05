import os
import json
import tempfile
import shutil
from pathlib import Path
from typing import Dict, Any

import streamlit as st

from reviewers.tools import run_flake8_text, run_mypy_text
from reviewers.patcher import apply_patch, rollback_backup
from reviewers.llm_client import LLMClient
from orchestrator import ReviewOrchestrator
from dotenv import load_dotenv


load_dotenv()
#Config/Startup

st.set_page_config(page_title="AI Code Reviewer", layout="wide")
st.title("AI Code Reviewer & Bug Detector - Streamlit (Gemini)")

GEMINI_MODEL = os.environ.get("GEMINI_MODEL", "gemini-2.5-flash")
GEMINI_KEY = os.environ.get("GEMINI_API_KEY", None)
if GEMINI_MODEL is None:
    st.warning("GEMINI_API_KEY not set. Set it in your environment to call the LLM.")

#Instantiate Clients
llm_client = None
try:
    llm_client = LLMClient(model=GEMINI_MODEL)
except Exception as e:
    st.info(f"LLM client not available: {e}")

#UI: File Upload

uploaded = st.file_uploader("Upload one or more Python files (.py)", accept_multiple_files=True, type=["py"])
max_attempts = st.sidebar.slider("Max LLM attempts", 1, 5, 3)

if uploaded:
    files = {f.name: f.read().decode("utf-8") for f in uploaded}
    st.sidebar.markdown(f"**{len(files)} file(s) uploaded**")
    #Show File List
    with st.expander("Files uploaded", expanded=False):
        for name, content in files.items():
            st.code(content[:4000], language="python")
    if st.button("Run Review"):
        #Create Sandbox dir
        sandbox = Path(tempfile.mkdtemp(prefix="ai_review_"))
        st.write("Sandbox created:", str(sandbox))
        #Write files to sandbox
        for name, content in files.items():
            (sandbox / name).write_text(content, encoding="utf-8")

        orchestrator = ReviewOrchestrator(
            sandbox_dir=str(sandbox),
            llm_client=llm_client,
            max_attempts=max_attempts
        )

        with st.spinner("Running static checks and LLM loop..."):
            result = orchestrator.run(list(files.keys()))

        st.header("Review Summary")
        st.json({
            "final_status": result.get("final_status"),
            "attempts": result.get("attempts"),
            "metrics": result.get("metrics")
        })

        for f in result["files"]:
            st.subheader(f["path"])
            st.markdown("**Original Issues (before)**")
            st.json(f.get("before", {}))
            st.markdown("**Final Issues (after)**")
            st.json(f.get("after", {}))
            if f.get("diff"):
                st.markdown("**Suggested patch (unified diff)**")
                st.code(f["diff"], language="diff")
            if f.get("llm_responses"):
                st.markdown("**LLM responses (latest first)**")
                st.json(f["llm_responses"])

        #Allow download of patched files
        if result.get("patched_files"):
            st.success("Patches ready - download patched files or accept changes.")
            for pf in result["patched_files"]:
                p = Path(pf)
                if p.exists():
                    st.download_button(f"Download {p.name}", data=p.read_bytes(), file_name=p.name)

        if st.button("Remove Sandbox"):
            try:
                shutil.rmtree(sandbox)
                st.success("Sandbox removed.")
            except Exception as e:
                st.error(f"Failed to remove sandbox: {e}")
