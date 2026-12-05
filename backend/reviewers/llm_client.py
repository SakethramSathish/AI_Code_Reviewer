import os
import json
from typing import Dict, Any

#Try to import the common GenAI SDKs
HAS_GENAI = False
genai = None
try:
    from google import genai
    genai = genai
    HAS_GENAI = True
except Exception:
    try:
        import google.generativeai as genai2
        genai = genai2
        HAS_GENAI = True
    except Exception:
        HAS_GENAI = False

class LLMClient:
    def __init__(self, model: str = "gemini-2.5-flash"):
        self.model = model
        key = os.environ.get("GEMINI_API_KEY")
        if not key:
            raise RuntimeError("Set GEMINI_API_KEY in your environment.")
        if not HAS_GENAI:
            raise RuntimeError("google.generativeai SDK not installed.")
        #Configure based on sdk
        try:
            if hasattr(genai, "configure"):
                genai.configure(api_key=key)
            else:
                setattr(genai, "api_key", key)
        except Exception:
            pass
        #Some SDKs offer a client factory; we keep a minimal wrapper.

    def _build_prompt(self, filename: str, content: str, static_reports: Dict[str, Any]) -> str:
        system = (
            "You are an expert Python code reviewer. "
            "Given the file content and static analysis reports, return a JSON object with fields:\n"
            " - summary: short string\n"
            " - issues: list of {line, severity, message}\n"
            " - patch: the full updated file content as a string, or null if no code change required\n"
            " - verification: short string steps to verify\n"
            "Return only valid JSON (no extra commentary)."
        )
        payload = {
            "filename": filename,
            "content": content,
            "static_reports": static_reports
        }
        prompt = system + "\n\n" + json.dumps(payload, indent=2)
        return prompt
    
    def review(self, filename: str, content: str, static_reports: Dict[str,Any]) -> Dict[str, Any]:
        prompt = self._build_prompt(filename, content, static_reports)
        #Most genai variants provide a generate or generate_text API; try common ones
        raw_text = None
        try:
            if hasattr(genai, "Client"):
                client = genai.Client()
                resp = client.models.generate_content(model=self.model, contents=[prompt], temperature=0.0, max_output_tokens=1600)
                raw_text = getattr(resp, "text", None) or str(resp)
            elif hasattr(genai, "GenerativeModel"):
                model_obj = genai.GenerativeModel(self.model)
                resp = model_obj.generate_content(
                    prompt,
                    generation_config={"temperature": 0.0, "max_output_tokens": 1600},
                )
                raw_text = getattr(resp, "text", None) or str(resp)
            elif hasattr(genai, "generate_text"):
                resp = genai.generate_text(model=self.model, prompt=prompt, temperature=0.0)
                raw_text = getattr(resp, "text", None) or str(resp)
            elif hasattr(genai, "generate_content"):
                resp = genai.generate_content(model=self.model, contents=[prompt], temperature=0.0, max_output_tokens=1600)
                raw_text = getattr(resp, "text", None) or str(resp)
            else:
                raise RuntimeError("No supported Gemini generation method found on SDK.")
        except Exception as e:
            raw_text = f"LLM call failed: {e}"

        parsed = {"raw": raw_text}
        #Try to extract JSON object from raw_text
        try:
            start = raw_text.find("{")
            end = raw_text.rfind("}") + 1
            if start != -1 and end != -1:
                candidate = raw_text[start:end]
                parsed_json = json.loads(candidate)
                parsed["json"] = parsed_json
            else:
                parsed["json"] = None
        except Exception as e:
            parsed["json"] = None
            parsed["parse_error"] = str(e)

        return parsed