from pathlib import Path
import shutil
import difflib
from typing import Dict, Any

def apply_patch(file_path: str, new_content: str, backup: bool=True) -> Dict[str, Any]:
    """
    Writes new_content to file_path, backing up the old file if backup=True.
    Returns dict with applied status and unified diff.
    """
    p = Path(file_path)
    if not p.exists():
        return {"ok": False, "reason": "file missing"}
    
    old = p.read_text(encoding="utf-8")
    if old == new_content:
        return {"ok": True, "applied": False, "reason": "no change", "diff": ""}
    
    if backup:
        bak = p.with_suffix(p.suffix + ".bak")
        shutil.copy(p, bak)

    p.write_text(new_content, encoding="utf-8")

    diff = "".join(difflib.unified_diff(
        old.splitlines(True),
        new_content.splitlines(True),
        fromfile=str(p),
        tofile=str(p) + " (patched)",
    ))
    return {"ok": True, "applied": True, "diff": diff}

def rollback_backup(file_path: str) -> Dict[str, Any]:
    """
    If backup exists (filename.bak), restore it.
    """
    p = Path(file_path)
    bak = p.with_suffix(p.suffix + ".bak")
    if bak.exists():
        shutil.copy(bak, p)
        return {"ok": True, "restored": True}
    return {"ok": False, "reason": "no backup"}