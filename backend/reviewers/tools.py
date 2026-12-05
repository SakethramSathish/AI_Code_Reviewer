import re
import subprocess
from pathlib import Path
from typing import Dict, Any

def run_flake8_text(source_text: str, filename: str = "uploaded.py", workdir: str = ".") -> Dict[str, Any]:
    """
    Write source_text to a file (in workdir) and run flake8 with a machine-friendly format.
    Returns structured dict: {"tool":"flake8","issues":[...], "raw": "..."}
    """
    p = Path(workdir) / filename
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(source_text, encoding="utf-8")

    cmd = ["flake8", "--format=%(path)s::%(row)d::%(col)d::%(code)s::%(text)s", str(p)]
    proc = subprocess.run(cmd, capture_output=True, text=True)
    issues=[]
    for line in proc.stdout.splitlines():
        try:
            path, row, col, code, text = line.split("::", 4)
            issues.append({
                "path": path,
                "line": int(row), 
                "col": int(col),
                "code": code,
                "message": text.strip(),
            })
        except ValueError:
            continue
    return {"tool": "flake8", "issues": issues, "raw": proc.stdout, "returncode": proc.returncode}

def run_mypy_text(source_text: str, filename: str = "uploaded.py", workdir: str = ".") -> Dict[str, Any]:
    """
    Write source_text to a file (in workdir) and run mypy.
    Returns structured dict.
    """
    p = Path(workdir) / filename
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(source_text, encoding="utf-8")

    cmd = ["mypy", str(p), "--hide-error-context", "--no-color-output"]
    proc = subprocess.run(cmd, capture_output=True, text=True)
    issues = []
    mypy_pattern = re.compile(r"^(.+?):(\d+):\s*([a-zA-Z]+):\s*(.+)$")
    for line in proc.stdout.splitlines():
        match = mypy_pattern.match(line.strip())
        if match:
            path, line_no, typ, message = match.groups()
            issues.append({
                "path": path.strip(),
                "line": int(line_no),
                "type": typ.strip(),
                "message": message.strip(),
            })
    return {"tool": "mypy", "issues": issues, "raw": proc.stdout, "returncode": proc.returncode}