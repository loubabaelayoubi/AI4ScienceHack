from backend.app.mapping import build_mapping_output
from backend.app.mapping_schema import ALLOWED_FIELDS

def assert_shape(d):
    assert set(d.keys()) == {"use_case","mp_filters","fields","weights","limit"}
    assert "material_id" in d["fields"] and "formula_pretty" in d["fields"]
    for k in list(d["weights"].keys()) + list((d["mp_filters"].get("numeric") or {}).keys()):
        assert k in ALLOWED_FIELDS

def test_heat_sink():
    out = build_mapping_output("Need a good heat sink for GPU, lightweight")
    assert_shape(out)
    assert "energy_above_hull" in (out["mp_filters"]["numeric"] or {})

def test_transparent_conductor():
    out = build_mapping_output("Transparent conductor for display stacks")
    assert_shape(out)

def test_marine_bolt():
    out = build_mapping_output("Marine bolt, corrosion resistant and stiff")
    assert_shape(out)

def test_implant():
    out = build_mapping_output("Biocompatible implant, avoid toxic elements")
    assert_shape(out)

def test_vague():
    out = build_mapping_output("make it awesome and shiny")
    assert_shape(out)
