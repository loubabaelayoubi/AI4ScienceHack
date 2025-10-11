# Example Configuration Files

This directory contains example JSON configuration files for various use cases. You can use these as templates or run them directly.

## Available Examples

### 1. `pool_floor.json`
**Use Case:** Pool floor materials - strong, stable silicates
- Elements: Si and O
- Requirements: High strength (bulk/shear modulus), stability, reasonable density
- Limit: 16 materials

### 2. `solar_cell.json`
**Use Case:** Semiconductors for solar cells
- Band gap: 1.0 - 2.0 eV (optimal for solar absorption)
- Requirements: Stability, direct band gap preferred
- Limit: 20 materials

### 3. `lightweight_strong.json`
**Use Case:** Aerospace materials - lightweight but strong
- Density: < 4.0 g/cm³
- Requirements: High mechanical strength, low density
- Limit: 15 materials

## How to Use

### With Python Script
```bash
cd ..
python3 -c "
import json
from material_arena import MaterialArena

with open('example_configs/pool_floor.json') as f:
    config = json.load(f)

arena = MaterialArena('your_api_key')
results = arena.query_and_rank(config)

for mat in results[:5]:
    print(f'{mat[\"formula_pretty\"]}: {mat[\"score\"]:.3f}')
"
```

### With API
```bash
curl -X POST "http://localhost:8000/battle/formatted" \
  -H "Content-Type: application/json" \
  -d @example_configs/pool_floor.json
```

### Modify for Your Use Case

Copy and modify these files to create your own configurations:

```bash
cp example_configs/pool_floor.json my_custom_config.json
# Edit my_custom_config.json with your parameters
```

## Configuration Structure

```json
{
  "use_case": "identifier_for_this_query",
  "mp_filters": {
    // Filters for Materials Project API
    "elements": ["Si", "O"],        // At least these elements
    "is_stable": true,               // Thermodynamically stable
    "band_gap": [1.0, 2.0],         // Min-max range
    "energy_above_hull": [null, 0.05] // Open-ended range
  },
  "fields": [
    // Properties to retrieve
    "material_id",
    "formula_pretty",
    "density",
    "bulk_modulus"
  ],
  "weights": {
    // Scoring weights (positive = higher is better)
    "bulk_modulus": 0.4,      // 40% weight, maximize
    "density": -0.2           // 20% weight, minimize
  },
  "limit": 16  // Number of top results
}
```

## Tips

- **Positive weights**: Higher values score better (e.g., strength)
- **Negative weights**: Lower values score better (e.g., cost, density)
- **Open ranges**: Use `null` for unbounded: `[null, 5.0]` or `[2.0, null]`
- **Stability**: Use `energy_above_hull: [null, 0.1]` or `is_stable: true`
- **Elements**: 
  - `elements: ["Si", "O"]` - contains at least Si AND O
  - `chemsys: "Si-O"` - contains ONLY Si and/or O

