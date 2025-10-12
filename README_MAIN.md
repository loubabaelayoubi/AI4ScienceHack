# ⚔️ Materials Battle Arena - Complete System

## 🎯 What This Does

**Input:** Natural language prompt describing what material you need  
**Output:** Top materials from Materials Project database, ranked using ELO system

Example:
```
Input:  "Find a transparent, conductive material for smartphone touchscreens"
Output: YF₃ (ELO 6393), TbF₃ (ELO 6385), SmF₃ (ELO 6299), ...
```

## 🚀 Quick Start (3 Options)

### Option 1: Interactive Script ⭐ EASIEST
```bash
python quickstart_integrated.py
```
Just type what you need and get results!

### Option 2: REST API ⭐ FOR FRONTEND
```bash
# Start server
python integrated_api.py

# In another terminal or from your frontend
curl -X POST "http://localhost:8000/search" \
  -H "Content-Type: application/json" \
  -d '{"prompt": "Find materials for touchscreens", "limit": 5}'
```

### Option 3: Python Library ⭐ FOR SCRIPTING
```python
from integrated_arena import IntegratedMaterialsArena

arena = IntegratedMaterialsArena()
result = arena.search_materials("Find materials for touchscreens", limit=5)

for mat in result['materials']:
    print(f"{mat['formula_pretty']}: ELO {mat['elo']}")
```

## 🧩 How It Works

```
Your Prompt
    ↓
🧠 LLM (Qwen via OpenRouter)
    ↓ Generates search config
📊 Materials Project API
    ↓ Fetches real materials data
⚔️  ELO Tournament System
    ↓ Materials compete on properties
🏆 Ranked Results
```

### Example Pipeline

```python
# 1. You say:
"Find a transparent, conductive material for touchscreens"

# 2. LLM generates:
{
  "mp_filters": {
    "band_gap": [1.5, null],  # Transparent
    "is_metal": false,         # Conductive but not metal
    "is_stable": true          # Stable materials
  },
  "weights": {
    "band_gap": 0.5,          # Prioritize transparency
    "formation_energy": -0.3   # Prioritize stability
  }
}

# 3. System queries Materials Project and ranks 11,631 materials

# 4. You get:
Top 5: YF₃, TbF₃, SmF₃, TmHfF₇, ThF₄
```

## 📁 Project Structure

```
AI4ScienceHack/
├── 🔗 INTEGRATION (NEW!)
│   ├── integrated_arena.py       # Complete pipeline
│   ├── integrated_api.py          # REST API
│   ├── quickstart_integrated.py  # Interactive script
│   ├── test_integration.py       # Tests
│   └── INTEGRATION_README.md     # Full docs
│
├── 🧠 LLM MAPPING
│   └── backend/app/
│       ├── mapping.py            # Main mapping logic
│       ├── mapping_llm.py        # OpenRouter integration
│       └── mapping_*.py          # Support files
│
├── ⚔️  MATERIALS ARENA
│   └── src/
│       ├── material_arena.py     # ELO ranking system
│       └── arena_api.py          # Original API
│
└── 📚 DOCUMENTATION
    ├── docs/                     # Original docs
    └── backend/README.md         # LLM system docs
```

## 🎮 API Endpoints

### `POST /search`
Get ranked materials from natural language.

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
  "materials": [
    {
      "material_id": "mp-4820",
      "formula_pretty": "ZrSiO₄",
      "elo": 1650.5,
      "bulk_modulus": 202.03,
      ...
    }
  ]
}
```

### `POST /search/formatted`
Same but with battle stats (0-100 scale) for frontend.

## 🔑 Configuration

### 1. Materials Project API Key
Already configured in the code:
```python
MP_API_KEY = "DDiaSo4m2HXgnCfsmh3E2gNMK0UHCZPl"
```

### 2. LLM API Key (OpenRouter)
Configure in `backend/.env`:
```env
LLM_PROVIDER=openrouter
OPENROUTER_API_KEY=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
OPENROUTER_MODEL=qwen/qwen-2.5-72b-instruct
```

## 🧪 Testing

```bash
# Quick test
python test_integration.py single

# Test multiple prompts
python test_integration.py multiple

# Test formatted output
python test_integration.py formatted

# All tests
python test_integration.py
```

## 📊 Example Prompts

Try these:
- "Find a transparent, conductive material for smartphone touchscreens"
- "I need a lightweight but strong material for aerospace"
- "Find materials for pool flooring that are strong and stable"
- "Find a solid material for my roof that keeps heat"
- "I need a hard material for cutting tools"

## 🎯 Key Features

✅ **Natural Language Input** - No need to know materials science  
✅ **LLM-Powered** - Smart interpretation of your needs  
✅ **Real Data** - 150,000+ materials from Materials Project  
✅ **ELO Ranking** - Materials compete in tournaments  
✅ **REST API** - Easy frontend integration  
✅ **Battle Stats** - Gamified output (Strength, Endurance, etc.)

## 🚀 For Frontend Developers

Use the `/search/formatted` endpoint:

```javascript
const response = await fetch('http://localhost:8000/search/formatted', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    prompt: "Find materials for touchscreens",
    limit: 10
  })
});

const data = await response.json();

// Each material has:
// - formula_pretty: "YF₃"
// - elo: 6393.1
// - Strength, Endurance, etc. (0-100)
```

## 📚 Documentation

- **Integration Guide**: `INTEGRATION_README.md`
- **LLM Mapping**: `backend/README.md`
- **Materials Arena**: `docs/README.md`
- **API Docs**: Run server → `http://localhost:8000/docs`

## 🎓 How the Ranking Works

### ELO Tournament System

1. **Query**: Fetch materials matching filters
2. **Normalize**: Scale properties to [0, 1]
3. **Tournament**: Materials face each other pairwise
4. **ELO Update**: Winners gain ELO points, losers lose points
5. **Rank**: Sort by final ELO rating

### Weighted Properties

The LLM determines which properties matter:
- **Positive weight** = higher is better (e.g., strength)
- **Negative weight** = lower is better (e.g., density)

Example:
```python
{
  "bulk_modulus": 0.4,      # Want strong (40% weight)
  "density": -0.3,          # Want light (30% weight)
  "energy_above_hull": -0.3 # Want stable (30% weight)
}
```

## 🐛 Troubleshooting

### "No materials found"
- LLM filters too restrictive
- Try broader prompt
- Check generated config in response

### "LLM error"
- Check OpenRouter API key in `backend/.env`
- Verify key is valid

### "Materials Project error"
- Check internet connection
- MP API may be rate-limiting

## ✅ System Verified

The integration has been tested end-to-end:
- ✅ LLM generates valid configs
- ✅ Materials Project API queries work
- ✅ ELO ranking system works
- ✅ Results are sensible and ranked properly

## 🎉 Ready to Use!

```bash
# Start using it now!
python quickstart_integrated.py

# Or start the API server
python integrated_api.py
```

---

**Built for AI4Science Hackathon** 🚀

