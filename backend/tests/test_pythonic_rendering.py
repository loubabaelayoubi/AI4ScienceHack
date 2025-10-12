from backend.app.mapping import build_mapping_output

def test_pythonic_drop_none_keys():
    # prompt likely to omit elements; we still want a valid mapping
    out = build_mapping_output("Generic test without elements")
    mf = out["config"]["mp_filters"]
    assert "elements" not in mf
    assert "exclude_elements" not in mf or isinstance(mf.get("exclude_elements"), list)
    # energy_above_hull range directly in mp_filters (flat format)
    assert "energy_above_hull" in mf
    rng = mf["energy_above_hull"]
    assert isinstance(rng, list) and len(rng) == 2 and (rng[0] is None or isinstance(rng[0], float)) and (rng[1] is None or isinstance(rng[1], float))

def test_booleans_strict():
    out = build_mapping_output("Transparent ceramics")
    mf = out["config"]["mp_filters"]
    # if present, booleans must be real bool
    for b in ("is_stable", "is_metal"):
        if b in mf:
            assert isinstance(mf[b], bool)
