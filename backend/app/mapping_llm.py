# backend/app/mapping_llm.py
import os, json, requests
from typing import Dict

OPENROUTER_API_KEY = os.getenv("OPENROUTER_API_KEY", "")
OPENROUTER_MODEL   = os.getenv("OPENROUTER_MODEL", "qwen/qwen-2.5-72b-instruct")

ALLOWED_FIELDS_STR = ", ".join(sorted([
  "elements","nelements","formula_pretty","chemsys","material_id",
  "volume","density","density_atomic",
  "formation_energy_per_atom","energy_above_hull","is_stable",
  "band_gap","cbm","vbm","efermi","is_gap_direct","is_metal",
  "is_magnetic","total_magnetization",
  "bulk_modulus","shear_modulus","homogeneous_poisson",
  "weighted_surface_energy","weighted_work_function"
]))

SYSTEM = f"""
You are an expert materials scientist preparing structured queries for the Materials Project API.

OUTPUT: JSON ONLY with keys:
- use_case (string)
- mp_filters (object)
  - numeric (object of {{allowed_property: [min, max]}} with null ONLY allowed inside ranges)
  - elements (null or list of element symbols)
  - exclude_elements (null or list of element symbols)
  - is_stable (true/false only)
  - is_metal (true/false only)
- fields (array of allowed properties; must include "material_id" and "formula_pretty")
- weights (object of {{allowed_property: float}}; positive=higher is better, negative=lower)
- limit (integer)

STRICT RULES:
- Use ONLY these property names: {ALLOWED_FIELDS_STR}.
- Put ALL numeric ranges inside mp_filters.numeric as [min, max] using null ONLY for open bounds.
- Do NOT invent properties. If unsure, OMIT.
- Do NOT output null for booleans or list fields. Use true/false for booleans; use null or a concrete list for elements/exclude_elements (no null items).
- Weights must reflect the prompt intent and sum approximately to 1 in L1 norm. If a property is not justified by the prompt, OMIT it from weights.
- Always include "material_id" and "formula_pretty" in fields.
- Prefer to OMIT rather than guess.
- No extra text; JSON only.
""".strip()

OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions"

def llm_health() -> bool:
    try:
        if not OPENROUTER_API_KEY:
            return False
        # lightweight request
        r = requests.get("https://openrouter.ai/api/v1/models",
                         headers={"Authorization": f"Bearer {OPENROUTER_API_KEY}"},
                         timeout=10)
        return r.status_code == 200
    except Exception:
        return False

def call_llm_to_json(user_text: str) -> Dict:
    if not OPENROUTER_API_KEY:
        return {}
    payload = {
        "model": OPENROUTER_MODEL,
        "response_format": {"type": "json_object"},
        "messages": [
            {"role":"system","content": SYSTEM},
            {"role":"user","content": f'User request: "{user_text}". Return JSON only.'}
        ],
        "temperature": 0.2
    }
    try:
        r = requests.post(
            OPENROUTER_URL,
            headers={
                "Authorization": f"Bearer {OPENROUTER_API_KEY}",
                "Content-Type": "application/json"
            },
            json=payload,
            timeout=60
        )
        r.raise_for_status()
        data = r.json()
        content = data["choices"][0]["message"]["content"]
        # extract first {...}
        s, e = content.find("{"), content.rfind("}")
        blob = content[s:e+1] if s != -1 and e != -1 else "{}"
        return json.loads(blob)
    except Exception:
        return {}