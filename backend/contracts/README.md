{
  "task": "short english label, e.g. 'roofing in hot-dry climate' or 'camera lens'",
  "context_id": "snake_case id, e.g. roof_hot_dry, camera_lens, camera_housing",
  "location": { "city": "Los Angeles", "country": "US", "climate": "hot_dry" },

  "mp_filters": {
    "numeric": {
      "band_gap": [2.0, null],
      "density": [0.0, 8.0],
      "energy_above_hull": [0.0, 0.1],
      "thermal_conductivity": [null, 15.0]
    },
    "include_elements": null,
    "exclude_elements": ["Pb", "Hg", "Cd", "As"]
  },

  "ranking": {
    "weights": {
      "thermal_conductivity": -0.50,
      "band_gap": 0.30,
      "elastic_modulus": 0.15,
      "density": -0.05
    },
    "k": 10,
    "diversify": { "method": "kmeans", "n_clusters": 10 }
  },

  "fields": [
    "material_id","formula_pretty",
    "band_gap","density","energy_above_hull",
    "formation_energy_per_atom","elasticity","thermal_conductivity"
  ],

  "notes_en": "Hot-dry roofing: low κ (insulation), high band gap (solar reflectance proxy), good stability (E_hull<=0.1), moderate density."
}
