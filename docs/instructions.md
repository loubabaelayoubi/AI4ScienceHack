# ⚔️ Materials Battle Arena

A **gamified scientific search engine** where materials compete to determine the *best one for a given use case* — powered by the [Materials Project API](https://next-gen.materialsproject.org/).

Example:  
> “I want a material for the floor of my pool.”  
The system interprets that request, queries real material data, and runs a **tournament** where materials battle based on physical properties.

---

## 🧩 Overview

**Goal:** Build an interactive app that combines **LLM reasoning**, **materials science data**, and **fun competition mechanics**.

### 🧠 The Idea

1. The user describes a material need in natural language.  
   _e.g._ “I need something strong, lightweight, and water-resistant.”

2. The **LLM** translates this into **scientific constraints** — properties from Materials Project (`band_gap`, `density`, `formation_energy_per_atom`, etc.).

3. The backend queries the **Materials Project API** to get a candidate set of materials.

4. The **user (or a heuristic)** plays a mini “battle” to decide the winner — the material that best fits the use case.

---

## ⚙️ Architecture
┌────────────────────────┐
│      Frontend (UI)     │
│ React + Tailwind + API │
│ • Shows material cards │
│ • “Battle” interface   │
└────────────┬───────────┘
│
▼
┌────────────────────────┐
│       FastAPI API      │
│ Endpoint: /battle/topk │
│ - Receives intent JSON │
│ - Queries Materials API│
│ - Normalizes stats     │
│ - Returns top-k        │
└────────────┬───────────┘
│
▼
┌────────────────────────┐
│  LLM / Intent Parser   │
│ - Translates user text │
│   → material filters   │
│   → battle stat weights│
└────────────────────────┘

---

## 🧱 Components

### 1. **LLM Parser**
- Takes user query (e.g. “I need a strong, cheap material for a boat hull”)
- Returns JSON like:
```json
{ "task": "short english label, e.g. 'roofing in hot-dry climate' or 'camera lens'", 
  "context_id": "snake_case id, e.g. roof_hot_dry, camera_lens, camera_housing", 
  "mp_filters": { "numeric": { "band_gap": [2.0, null], "density": [0.0, 8.0], "energy_above_hull": [0.0, 0.1], "thermal_conductivity": [null, 15.0] }, "include_elements": null, "exclude_elements": ["Pb", "Hg", "Cd", "As"] },
  "ranking": { "weights": { "thermal_conductivity": -0.50, "band_gap": 0.30, "elastic_modulus": 0.15, "density": -0.05 }, "k": 10, "diversify": { "method": "kmeans", "n_clusters": 10 } },
  "fields": [ "material_id","formula_pretty", "band_gap","density","energy_above_hull", "formation_energy_per_atom","elasticity","thermal_conductivity" ],
  "notes_en": "Hot-dry roofing: low κ (insulation), high band gap (solar reflectance proxy), good stability (E_hull<=0.1), moderate density." 
  }

2. Backend: arena_pipeline.py

Handles:
	•	Fetching data from Materials Project
	•	Mapping physical properties → normalized “battle stats”
	•	Scoring & ranking
	•	Returning top-k materials

Output

JSON list of top-k materials with both real values and battle stats:

[
  {
    "formula_pretty": "SiO2",
    "Strength": 80.5,
    "Endurance": 92.1,
    "Agility": 45.3,
    "Intelligence": 37.2,
    "Score": 75.8
  },
  ...
]


🧭 Roadmap (Hackathon Checklist)

🧪 References
	•	Materials Project API docs