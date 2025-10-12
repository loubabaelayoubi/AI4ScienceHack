from typing import Dict, Any
from .mapping_llm import call_llm_to_json, llm_health
from .mapping_normalize import (
    normalize_name, sanitize_numeric_filters, enforce_stability,
    normalize_weights, collect_fields, DEFAULT_EXCLUDE,
    coerce_flat_filters_to_numeric, drop_nulls_outside_ranges,
    SCORING_ONLY_PROPERTIES
)
from .mapping_schema import validate_contract, ALLOWED_FIELDS

def build_mapping_output(user_text: str) -> Dict[str, Any]:
    raw = call_llm_to_json(user_text) or {}

    use_case = raw.get("use_case") or "generic_request"

    # mp_filters base (do NOT invent)
    mp_filters_raw = raw.get("mp_filters") or {}
    mp_filters_raw = coerce_flat_filters_to_numeric(mp_filters_raw)
    mp_filters_raw = drop_nulls_outside_ranges(mp_filters_raw)

    # numeric filters: remap keys -> allow-list, sanitize, enforce stability only
    numeric_raw = (mp_filters_raw.get("numeric") or {})
    mapped_numeric = {}
    for k, rng in (numeric_raw.items()):
        nk = normalize_name(k)
        if nk: mapped_numeric[nk] = rng
    numeric = sanitize_numeric_filters(mapped_numeric)
    numeric = enforce_stability(numeric)  # allowed default; it's a range

    # Flatten: merge numeric filters directly into mp_filters (no nested "numeric" key)
    # BUT exclude scoring-only properties from filters
    mp_filters = {}
    
    # Add numeric ranges but ONLY those that are valid API filters
    for prop, value in numeric.items():
        if prop not in SCORING_ONLY_PROPERTIES:
            mp_filters[prop] = value
    
    # Add elements/exclude_elements if present
    if mp_filters_raw.get("elements"):
        mp_filters["elements"] = mp_filters_raw["elements"]
    if mp_filters_raw.get("exclude_elements"):
        mp_filters["exclude_elements"] = mp_filters_raw["exclude_elements"]
    
    # Add booleans if present and valid
    if "is_stable" in mp_filters_raw and isinstance(mp_filters_raw["is_stable"], bool):
        mp_filters["is_stable"] = mp_filters_raw["is_stable"]
    if "is_metal" in mp_filters_raw and isinstance(mp_filters_raw["is_metal"], bool):
        mp_filters["is_metal"] = mp_filters_raw["is_metal"]

    # final cleanup: drop None keys (None inside numeric ranges is preserved by update above)
    mp_filters = {k: v for k, v in mp_filters.items() if v is not None}

    # weights: map & normalize; do NOT invent
    weights_raw = raw.get("weights") or {}
    mapped_weights = {}
    for k, w in weights_raw.items():
        nk = normalize_name(k)
        if nk: mapped_weights[nk] = float(w)
    weights = normalize_weights(mapped_weights)

    # fields: union(weights,numeric) + required; DO NOT add extra unknowns
    suggested_fields = raw.get("fields") or []
    suggested_fields = [normalize_name(f) or "" for f in suggested_fields]
    suggested_fields = [f for f in suggested_fields if f in ALLOWED_FIELDS]
    fields = sorted(set(collect_fields(weights, numeric)) | set(suggested_fields))

    limit = int(raw.get("limit") or 16)

    config = {
        "use_case": use_case,
        "mp_filters": mp_filters,
        "fields": fields,
        "weights": weights,
        "limit": limit
    }
    validate_contract(config)
    
    # Wrap in name/description/config structure
    out = {
        "name": use_case.replace("_", " ").title(),
        "description": f"Materials for: {user_text}",
        "config": config
    }
    return out

if __name__ == "__main__":
    from pprint import pprint
    print("LLM health:", llm_health())
    result = build_mapping_output("Pool floor material: strong and stable silicates")
    pprint(result, sort_dicts=False, width=100)
