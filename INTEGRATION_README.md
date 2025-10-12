# 🔗 Integrated Materials Battle Arena

## Complete Pipeline: Prompt → LLM → Materials Ranking

This integration connects two systems:
1. **LLM Mapping** (`backend/app/mapping.py`) - Converts natural language to JSON config
2. **Materials Arena** (`src/material_arena.py`) - Queries Materials Project API and ranks materials

## 🚀 Quick Start

### Option 1: Python Script (Easiest)

```bash
python integrated_arena.py
```

This runs an example search and shows you the complete pipeline in action.

### Option 2: REST API (Best for Frontend)

```bash
python integrated_api.py
```

Then use the API:

```bash
curl -X POST "http://localhost:8000/search" \
  -H "Content-Type: application/json" \
  -d '{"prompt": "Find a transparent, conductive material for touchscreens", "limit": 5}'
```

### Option 3: Python Library (Most Flexible)

```python
from integrated_arena import IntegratedMaterialsArena

# Initialize
arena = IntegratedMaterialsArena()

# Search with natural language
result = arena.search_materials(
    "Find a transparent, conductive material for touchscreens",
    limit=10
)

# Print top materials
for mat in result['materials'][:5]:
    print(f"{mat['formula_pretty']}: ELO {mat['elo']}")
```

## 📋 How It Works

### Complete Pipeline

```
User Prompt
    ↓
[LLM Mapping System]
    ↓ Generates JSON config
{
  "use_case": "...",
  "mp_filters": {...},
  "fields": [...],
  "weights": {...},
  "limit": 10
}
    ↓
[Materials Arena]
    ↓ Queries Materials Project API
    ↓ Normalizes properties
    ↓ Calculates ELO ratings
    ↓
[Ranked Materials]
```

### Example Flow

1. **Input**: "Find a transparent, conductive material for touchscreens"

2. **LLM Output**:
```json
{
  "name": "Transparent Conductive Materials",
  "description": "Materials for: touchscreens",
  "config": {
    "use_case": "touchscreen_materials",
    "mp_filters": {
      "band_gap": [1.5, null],
      "is_stable": true,
      "is_metal": false
    },
    "fields": ["material_id", "formula_pretty", "band_gap", ...],
    "weights": {
      "band_gap": 0.5,
      "formation_energy_per_atom": -0.3
    },
    "limit": 10
  }
}
```

3. **Materials Arena Output**:
```json
{
  "materials": [
    {
      "material_id": "mp-xxxx",
      "formula_pretty": "InSnO",
      "elo": 1650.5,
      "band_gap": 2.3,
      ...
    }
  ]
}
```

## 🎯 API Endpoints

### `POST /search`
Search for materials using natural language.

**Request:**
```json
{
  "prompt": "Find materials for pool flooring",
  "limit": 10
}
```

**Response:**
```json
{
  "name": "Pool Flooring Materials",
  "description": "Materials for: pool flooring",
  "config": {...},
  "materials": [
    {
      "material_id": "mp-4820",
      "formula_pretty": "ZrSiO4",
      "elo": 1650.5,
      "bulk_modulus": 202.03,
      ...
    }
  ],
  "count": 10
}
```

### `POST /search/formatted`
Same as `/search` but with battle stats format (0-100 scale) for frontend.

**Response:**
```json
{
  "name": "Pool Flooring Materials",
  "materials": [
    {
      "material_id": "mp-4820",
      "formula_pretty": "ZrSiO4",
      "elo": 1650.5,
      "Strength": 100.0,
      "Endurance": 99.1,
      "Stability": 95.0
    }
  ]
}
```

## 🧪 Testing

```bash
# Run all tests
python test_integration.py

# Run specific test
python test_integration.py single
python test_integration.py multiple
python test_integration.py formatted
```

## 📊 Example Prompts

Try these prompts:

```python
"Find a transparent, conductive material for smartphone touchscreens"
"I need a lightweight but strong material for aerospace applications"
"Find materials for pool flooring that are strong and stable"
"Find a solid material for my roof that keeps heat"
"I need a hard material for cutting tools"
"Find a material for solar cells with good band gap"
```

## 🔧 Configuration

### LLM Provider
The LLM mapping uses OpenRouter (Qwen model). Configure in `backend/.env`:

```env
LLM_PROVIDER=openrouter
OPENROUTER_API_KEY=your_key_here
OPENROUTER_MODEL=qwen/qwen-2.5-72b-instruct
```

### Materials Project API
Update the API key in `integrated_arena.py` or set as environment variable:

```python
MP_API_KEY = "your_materials_project_key"
```

## 🎮 Frontend Integration

The `/search/formatted` endpoint returns data ready for visualization:

```javascript
// Example frontend fetch
const response = await fetch('http://localhost:8000/search/formatted', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    prompt: "Find materials for touchscreens",
    limit: 10
  })
});

const data = await response.json();

// data.materials contains ranked materials with battle stats
data.materials.forEach(material => {
  console.log(`${material.formula_pretty}: ELO ${material.elo}`);
  console.log(`  Strength: ${material.Strength}/100`);
  console.log(`  Endurance: ${material.Endurance}/100`);
});
```

## 📁 Project Structure

```
AI4ScienceHack/
├── backend/                    # LLM Mapping System
│   └── app/
│       ├── mapping.py         # Main LLM mapping logic
│       ├── mapping_llm.py     # LLM provider integration
│       └── mapping_normalize.py
├── src/                        # Materials Arena System
│   ├── material_arena.py      # Materials ranking with ELO
│   └── arena_api.py           # Original API (not needed)
├── integrated_arena.py         # 🔗 Integration layer
├── integrated_api.py           # 🔗 Integrated REST API
├── test_integration.py         # 🔗 Integration tests
└── INTEGRATION_README.md       # This file
```

## 🎯 Key Features

- ✅ **Natural Language Input**: Just describe what you need
- ✅ **LLM-Powered Mapping**: Automatically generates optimal search criteria
- ✅ **ELO Ranking System**: Materials compete in tournaments
- ✅ **Real Materials Data**: Direct from Materials Project database
- ✅ **Frontend-Ready**: Battle stats formatted 0-100
- ✅ **REST API**: Easy integration with any frontend
- ✅ **Flexible**: Use as library or API

## 🐛 Troubleshooting

### "No materials found"
- The LLM generated filters that are too restrictive
- Try a more general prompt
- Check the generated config in the response

### "LLM health: False"
- OpenRouter API key not configured
- Check `backend/.env` file
- Verify OPENROUTER_API_KEY is valid

### "Materials Project API error"
- Check MP_API_KEY is valid
- Verify internet connection
- Materials Project may be rate-limiting

## 📚 Documentation

- **LLM Mapping**: See `backend/README.md`
- **Materials Arena**: See `docs/README.md`
- **API Docs**: Run server and visit `http://localhost:8000/docs`

## 🎉 You're Ready!

The complete system is integrated and ready to use:

```bash
# Quick test
python integrated_arena.py

# Start API server
python integrated_api.py
```

Just input a prompt, get ranked materials! 🚀

