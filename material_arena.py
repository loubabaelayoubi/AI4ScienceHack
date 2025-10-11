from mp_api.client import MPRester

with MPRester(api_key="DDiaSo4m2HXgnCfsmh3E2gNMK0UHCZPl") as mpr:
    # retrieve SummaryDocs for a list of materials
    docs = mpr.summary.search(material_ids=["mp-149", "mp-13"])
    print(docs)

