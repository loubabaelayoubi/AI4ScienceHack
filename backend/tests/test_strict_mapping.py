import json
from backend.app.mapping import build_mapping_output

def _ok(d):
    assert set(d.keys()) == {"name","description","config"}
    c = d["config"]
    assert set(c.keys()) == {"use_case","mp_filters","fields","weights","limit"}
    assert "material_id" in c["fields"] and "formula_pretty" in c["fields"]
    # no nulls outside numeric ranges - booleans must be true/false if present
    mf = c["mp_filters"]
    if "is_stable" in mf:
        assert isinstance(mf["is_stable"], bool)
    if "is_metal" in mf:
        assert isinstance(mf["is_metal"], bool)
    # numeric ranges are lists of len 2 with optional nulls inside (flat format)
    for k, v in mf.items():
        if k not in ("elements", "exclude_elements", "is_stable", "is_metal"):
            assert isinstance(v, list) and len(v) == 2

def test_window_glass_example():
    txt = "I want a transparent window glass"
    out = build_mapping_output(txt)
    _ok(out)

def test_pool_floor_example():
    txt = "Pool floor material: strong and stable silicates"
    out = build_mapping_output(txt)
    _ok(out)

def test_no_invention():
    txt = "Just give me something generic"
    out = build_mapping_output(txt)
    _ok(out)
    # should not invent random fields; minimal numeric contains stability
    assert "energy_above_hull" in out["config"]["mp_filters"]
