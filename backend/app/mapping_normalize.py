from typing import Dict, List, Optional, Any
from .mapping_schema import ALLOWED_FIELDS, REQUIRED_ALWAYS_IN_FIELDS

SYNONYMS: Dict[str, str] = {
    "stability":"energy_above_hull",
    "thermodynamic_stability":"energy_above_hull",
    "corrosion_resistance":"energy_above_hull",
    "stiffness":"bulk_modulus",
    "scratch_resistance":"bulk_modulus",
    "rigidity":"bulk_modulus",
    "lightweight":"density",
    "weight":"density",
    "transparency":"band_gap",
    "optical_transparency":"band_gap",
    "conductive":"is_metal",
    "insulating":"band_gap",
    "poisson_ratio":"homogeneous_poisson",
}

DEFAULT_EXCLUDE = ["Pb","Hg","Cd","As"]

# Properties that can be used for scoring but NOT as API filters
SCORING_ONLY_PROPERTIES = {
    "bulk_modulus", "shear_modulus", "band_gap", "density", 
    "formation_energy_per_atom", "volume", "density_atomic"
}

def normalize_name(name: str) -> Optional[str]:
    if not name: return None
    key = name.strip().lower()
    if key in ALLOWED_FIELDS: return key
    return SYNONYMS.get(key)

def _to_float_or_none(x):
    if x in (None, "null"): return None
    try: return float(x)
    except Exception: return None

def sanitize_numeric_filters(numeric: Dict[str, Any]) -> Dict[str, List[Optional[float]]]:
    out: Dict[str, List[Optional[float]]] = {}
    for k, v in (numeric or {}).items():
        if k not in ALLOWED_FIELDS: 
            continue
        if not isinstance(v, (list, tuple)) or len(v) != 2:
            continue
        mn, mx = _to_float_or_none(v[0]), _to_float_or_none(v[1])
        if (mn is not None and mx is not None) and mn > mx:
            mn, mx = mx, mn
        out[k] = [mn, mx]
    return out

def coerce_flat_filters_to_numeric(mp_filters: Dict[str, Any]) -> Dict[str, Any]:
    """Move any numeric-like ranges accidentally put at mp_filters root into mp_filters.numeric."""
    numeric = mp_filters.get("numeric") or {}
    moved: Dict[str, Any] = {}
    for k, v in list(mp_filters.items()):
        if k in ("numeric","elements","exclude_elements","is_stable","is_metal"): 
            continue
        # Try detecting [min,max]
        if isinstance(v, (list, tuple)) and len(v) == 2:
            moved[k] = v
            del mp_filters[k]
    if moved:
        # normalize keys
        nmoved = {}
        for k, v in moved.items():
            nk = normalize_name(k)
            if nk: nmoved[nk] = v
        numeric = {**numeric, **nmoved}
        mp_filters["numeric"] = numeric
    return mp_filters

def drop_nulls_outside_ranges(mp_filters: Dict[str, Any]) -> Dict[str, Any]:
    """Remove nulls for non-range fields; only allow null within numeric bounds."""
    # elements/exclude_elements: if None -> drop; if list -> strip None entries; if empty -> drop
    for key in ("elements","exclude_elements"):
        if key in mp_filters:
            val = mp_filters[key]
            if val is None:
                mp_filters.pop(key, None)
            elif isinstance(val, list):
                cleaned = [x for x in val if x is not None]
                if cleaned:
                    mp_filters[key] = cleaned
                else:
                    mp_filters.pop(key, None)
            else:
                # invalid type -> drop
                mp_filters.pop(key, None)
    # booleans: keep only strict bool
    for key in ("is_stable","is_metal"):
        if key in mp_filters and not isinstance(mp_filters[key], bool):
            mp_filters.pop(key, None)
    return mp_filters

def enforce_stability(numeric: Dict[str, List[Optional[float]]]) -> Dict[str, List[Optional[float]]]:
    # Allowed: default stability bound only (it's a numeric interval, so null is allowed inside)
    if "energy_above_hull" not in numeric:
        numeric["energy_above_hull"] = [None, 0.1]
    return numeric

def normalize_weights(weights: Dict[str, float]) -> Dict[str, float]:
    w = {k: float(v) for k, v in (weights or {}).items() if k in ALLOWED_FIELDS and v != 0}
    if not w:
        return {"energy_above_hull": -1.0}
    # clamp to [-1,1] then renormalize L1 to ~1
    for k in w:
        w[k] = max(min(w[k], 1.0), -1.0)
    s = sum(abs(v) for v in w.values()) or 1.0
    return {k: (v / s) for k, v in w.items()}

def collect_fields(weights: Dict[str, float], numeric: Dict[str, List[Optional[float]]]) -> List[str]:
    keys = set(weights.keys()) | set((numeric or {}).keys())
    keys |= set(REQUIRED_ALWAYS_IN_FIELDS)
    return [k for k in keys if k in ALLOWED_FIELDS]