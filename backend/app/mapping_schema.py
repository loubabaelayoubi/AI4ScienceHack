from pydantic import BaseModel, Field, ConfigDict
from typing import Dict, List, Any

ALLOWED_FIELDS: set[str] = {
    "elements","nelements","formula_pretty","chemsys","material_id",
    "volume","density","density_atomic",
    "formation_energy_per_atom","energy_above_hull","is_stable",
    "band_gap","cbm","vbm","efermi","is_gap_direct","is_metal",
    "is_magnetic","total_magnetization",
    "bulk_modulus","shear_modulus","homogeneous_poisson",
    "weighted_surface_energy","weighted_work_function",
}

REQUIRED_ALWAYS_IN_FIELDS = ["material_id","formula_pretty"]

class MappingModel(BaseModel):
    use_case: str
    mp_filters: Dict[str, Any]
    fields: List[str]
    weights: Dict[str, float]
    limit: int = Field(16, ge=1, le=200)
    model_config = ConfigDict(extra="forbid")

def _validate_semantics_strict(d: dict) -> None:
    # fields allowed + required present
    for f in d["fields"]:
        assert f in ALLOWED_FIELDS, f"field not allowed: {f}"
    for req in REQUIRED_ALWAYS_IN_FIELDS:
        assert req in d["fields"], f"missing required field: {req}"
    # weights allowed
    for k in d["weights"].keys():
        assert k in ALLOWED_FIELDS, f"weight field not allowed: {k}"
    # mp_filters structure (flat format: numeric ranges directly in mp_filters)
    mf = d["mp_filters"]
    assert isinstance(mf, dict), "mp_filters must be an object"
    
    # Check all keys in mp_filters
    for k, v in mf.items():
        if k in ("elements", "exclude_elements"):
            # lists: must be list with no null items
            if v is not None:
                assert isinstance(v, list), f"{k} must be a list"
                assert all(x is not None for x in v), f"{k} contains null items"
        elif k in ("is_stable", "is_metal"):
            # booleans: true/false only
            assert v in (True, False), f"{k} must be true/false"
        else:
            # numeric range: must be allowed field and [min, max] format
            assert k in ALLOWED_FIELDS, f"filter field not allowed: {k}"
            assert isinstance(v, (list, tuple)) and len(v) == 2, f"{k}: range must be [min,max]"

def validate_contract(d: dict) -> dict:
    m = MappingModel(**d)
    # basic checks from pydantic done; now strict checks:
    _validate_semantics_strict(d)
    return m.model_dump()
