# ⚔️ Materials Battle Arena - Backend

A flexible backend system for querying the Materials Project API and ranking materials based on weighted scoring criteria.

## 🚀 Features

- **Flexible JSON-based queries**: Define filters, fields, and weights dynamically
- **Smart property extraction**: Automatically handles complex nested objects (bulk_modulus, shear_modulus, etc.)
- **Weighted scoring system**: Normalize and score materials based on multiple properties
- **REST API**: FastAPI endpoints for easy frontend integration
- **Frontend-ready formatting**: Convert scientific properties to "battle stats"

## 📦 Installation

```bash
# Install dependencies
pip install -r requirements.txt
```

## 🔑 API Key Setup

Get your Materials Project API key from: https://next-gen.materialsproject.org/api

Update the API key in:
- `material_arena.py` (for direct usage)
- `arena_api.py` (for API server)

Or better yet, use an environment variable:
```bash
export MP_API_KEY="your_api_key_here"
```

## 💻 Usage

### Option 1: Direct Python Usage

```python
from material_arena import MaterialArena

# Define your query configuration
config = {
    "use_case": "pool_floor",
    "mp_filters": {
        "elements": ["Si", "O"],
        "is_stable": True,
        "energy_above_hull": [None, 0.05],
        "is_metal": False
    },
    "fields": [
        "material_id",
        "formula_pretty",
        "density",
        "bulk_modulus",
        "shear_modulus",
        "energy_above_hull",
        "band_gap"
    ],
    "weights": {
        "bulk_modulus": 0.4,      # Higher is better (40% weight)
        "shear_modulus": 0.3,     # Higher is better (30% weight)
        "energy_above_hull": -0.2, # Lower is better (20% weight)
        "density": -0.1           # Lower is better (10% weight)
    },
    "limit": 16
}

# Initialize and query
arena = MaterialArena(api_key="your_api_key")
results = arena.query_and_rank(config)

# Print top materials
for material in results[:5]:
    print(f"{material['formula_pretty']}: Score = {material['score']:.3f}")
```

### Option 2: FastAPI Server

Start the API server:
```bash
python3 arena_api.py
```

Access the interactive API docs at: `http://localhost:8000/docs`

#### Example API Request:

```bash
curl -X POST "http://localhost:8000/battle/topk" \
  -H "Content-Type: application/json" \
  -d '{
    "use_case": "pool_floor",
    "mp_filters": {
      "elements": ["Si", "O"],
      "is_stable": true,
      "energy_above_hull": [null, 0.05],
      "is_metal": false
    },
    "fields": [
      "material_id",
      "formula_pretty",
      "density",
      "bulk_modulus",
      "shear_modulus",
      "energy_above_hull",
      "band_gap"
    ],
    "weights": {
      "bulk_modulus": 0.4,
      "shear_modulus": 0.3,
      "energy_above_hull": -0.2,
      "density": -0.1
    },
    "limit": 16
  }'
```

## 📋 Configuration Format

### `mp_filters`
Filters for querying Materials Project. Supports:
- **Element filters**: `"elements": ["Si", "O"]`
- **Boolean flags**: `"is_stable": true`, `"is_metal": false`
- **Range filters**: `"energy_above_hull": [0.0, 0.05]` (use `null` for open-ended)
- **Any Materials Project query parameter**

### `fields`
List of properties to retrieve. Common fields:
- `material_id`, `formula_pretty`
- `density`, `band_gap`
- `bulk_modulus`, `shear_modulus` (automatically extracts VRH values)
- `energy_above_hull`, `formation_energy_per_atom`
- `structure`, `symmetry`
- See full list in `mp_api.md`

### `weights`
Dictionary mapping field names to weights:
- **Positive weight**: Higher values are better (e.g., strength)
- **Negative weight**: Lower values are better (e.g., cost, density)
- Weights are normalized, so absolute values matter relatively

### `limit`
Number of top-ranked materials to return

## 🎯 Scoring Algorithm

1. **Query**: Fetch materials matching `mp_filters`
2. **Extract**: Get all requested `fields` (handles nested objects)
3. **Normalize**: For each weighted property:
   - Calculate min/max across all materials
   - Normalize to [0, 1] range
4. **Score**: Calculate weighted sum:
   ```
   score = Σ (normalized_value × weight) / Σ |weights|
   ```
5. **Rank**: Sort by score (descending)

## 🎮 Battle Stats Formatting

Use `format_for_frontend()` to convert scientific properties to game-like stats:

```python
formatted = arena.format_for_frontend(results)
```

Default mapping:
- `bulk_modulus` → **Strength**
- `shear_modulus` → **Endurance**
- `band_gap` → **Intelligence**
- `density` → **Weight**
- `energy_above_hull` → **Stability**

Customize with your own mapping:
```python
custom_mapping = {
    'thermal_conductivity': 'Heat',
    'elastic_modulus': 'Flexibility'
}
formatted = arena.format_for_frontend(results, custom_mapping)
```

## 🔧 API Endpoints

### `POST /battle/topk`
Returns raw materials with scores and all properties.

**Response:**
```json
{
  "materials": [...],
  "count": 16,
  "use_case": "pool_floor"
}
```

### `POST /battle/formatted`
Returns materials formatted with battle stats (normalized to 0-100).

**Response:**
```json
{
  "use_case": "pool_floor",
  "count": 16,
  "materials": [
    {
      "material_id": "mp-4820",
      "formula_pretty": "ZrSiO4",
      "score": 55.25,
      "Strength": 100.0,
      "Endurance": 99.01,
      "Weight": 44.56,
      "Stability": 50.0
    }
  ]
}
```

## 🧪 Examples

### Example 1: Lightweight Strong Materials
```python
config = {
    "use_case": "aircraft_structure",
    "mp_filters": {
        "is_stable": True,
        "density": [None, 5.0],
        "is_metal": False
    },
    "fields": ["material_id", "formula_pretty", "bulk_modulus", "shear_modulus", "density"],
    "weights": {
        "bulk_modulus": 0.4,
        "shear_modulus": 0.4,
        "density": -0.2
    },
    "limit": 20
}
```

### Example 2: Thermal Insulators
```python
config = {
    "use_case": "insulation",
    "mp_filters": {
        "is_stable": True,
        "band_gap": [2.0, None]  # Insulators
    },
    "fields": ["material_id", "formula_pretty", "density", "band_gap"],
    "weights": {
        "density": -0.6,      # Low density
        "band_gap": 0.4       # High band gap
    },
    "limit": 15
}
```

### Example 3: Semiconductors for Solar Cells
```python
config = {
    "use_case": "solar_cell",
    "mp_filters": {
        "is_stable": True,
        "band_gap": [1.0, 2.0],  # Optimal range for solar
        "is_metal": False
    },
    "fields": ["material_id", "formula_pretty", "band_gap", "energy_above_hull"],
    "weights": {
        "band_gap": 0.6,          # Close to 1.4 eV is ideal
        "energy_above_hull": -0.4  # Stability
    },
    "limit": 20
}
```

## 📊 Testing

Run the example script:
```bash
python3 material_arena.py
```

Expected output:
```
Querying Materials Project API...
Found 16 materials

Top 5 Materials:
--------------------------------------------------------------------------------

1. ZrSiO4 (mp-4820)
   Score: 0.5525
   Bulk Modulus: 202.03
   ...
```

## 🐛 Troubleshooting

### Issue: "TypeError: float() argument must be a string or a real number"
**Solution**: The code now handles nested objects (like bulk_modulus) automatically.

### Issue: API rate limiting
**Solution**: Materials Project allows 25 requests/second. For large queries:
- Use `fields` to limit returned data
- Cache results locally
- Use batch queries with material ID lists

### Issue: Missing properties
**Solution**: Not all materials have all properties. The scoring algorithm:
- Skips `None` values
- Only uses available properties for scoring
- Normalizes by sum of valid weights

## 📚 Resources

- [Materials Project API Docs](https://next-gen.materialsproject.org/api)
- [Materials Project Website](https://materialsproject.org/)
- [FastAPI Documentation](https://fastapi.tiangolo.com/)

## 🤝 Integration with Frontend

The `/battle/formatted` endpoint returns data ready for visualization:
- Scores normalized to 0-100
- Battle stats instead of scientific names
- Easy to map to visual elements (bars, radar charts, cards)

Example frontend fetch:
```javascript
const response = await fetch('http://localhost:8000/battle/formatted', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(config)
});
const data = await response.json();
// data.materials[0] = { formula_pretty: "ZrSiO4", score: 55.25, Strength: 100.0, ... }
```

## 📝 License

MIT License - feel free to use for your hackathon project!

