# 🗺️ Materials Battle Arena - Project Map

## 📦 Complete Project Structure

```
AI4ScienceHack/
│
├── 🎯 CORE SYSTEM
│   ├── material_arena.py       ⭐ Main backend logic (MaterialArena class)
│   ├── arena_api.py             FastAPI REST API wrapper
│   └── requirements.txt         Python dependencies
│
├── 📚 DOCUMENTATION
│   ├── GETTING_STARTED.md      👈 START HERE! Quick start guide
│   ├── README.md                Full documentation
│   ├── PROJECT_SUMMARY.md       Technical deep dive
│   ├── PROJECT_MAP.md           This file
│   ├── instructions.md          Original hackathon instructions
│   └── mp_api.md               Materials Project API reference
│
├── 🎮 INTERACTIVE TOOLS
│   ├── quickstart.py           👈 Interactive CLI (best for testing)
│   ├── examples.py              6 example use cases
│   └── utils.py                 Debugging & exploration tools
│
├── 🧪 TESTING
│   ├── test_system.py          👈 Run this to verify setup
│   └── mpi_api.ipynb            Jupyter notebook for exploration
│
├── 📋 EXAMPLE CONFIGS
│   └── example_configs/
│       ├── pool_floor.json
│       ├── solar_cell.json
│       ├── lightweight_strong.json
│       └── README.md
│
└── 🔧 CONFIG
    └── .gitignore               Git ignore file
```

## 🚀 Quick Action Guide

### First Time Setup

```bash
# 1. Install dependencies
pip install -r requirements.txt

# 2. Verify everything works
python3 test_system.py

# 3. Try it out!
python3 quickstart.py
```

### Daily Workflow

```bash
# Testing & Exploration
python3 quickstart.py              # Interactive menu
python3 examples.py                # Run all examples
python3 examples.py 3              # Run specific example
python3 utils.py inspect mp-149    # Inspect material

# Development
python3 arena_api.py               # Start REST API
python3 test_system.py             # Run tests

# Debugging
python3 utils.py fields            # List available fields
python3 utils.py compare mp-149 mp-66  # Compare materials
```

## 🎯 File Purpose Quick Reference

| File | Purpose | When to Use |
|------|---------|-------------|
| `material_arena.py` | Core backend logic | Import in your code |
| `arena_api.py` | REST API server | For frontend integration |
| `quickstart.py` | Interactive CLI | Testing & exploration |
| `examples.py` | Example queries | Learning & reference |
| `utils.py` | Debugging tools | Troubleshooting |
| `test_system.py` | System tests | Verify setup |

## 🔄 Data Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                        USER INPUT                               │
│          "I need a material for pool flooring"                  │
└─────────────────────────┬───────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────────┐
│                   TEAMMATE'S LLM PARSER                         │
│          Converts natural language → JSON config                │
└─────────────────────────┬───────────────────────────────────────┘
                          │
                          ▼
              ┌───────────────────────┐
              │   JSON Configuration  │
              │  {                    │
              │    "use_case": "...", │
              │    "mp_filters": {},  │
              │    "fields": [],      │
              │    "weights": {},     │
              │    "limit": 16        │
              │  }                    │
              └───────────┬───────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────────┐
│              YOUR BACKEND (material_arena.py)                   │
│                                                                 │
│  1. Parse config                                                │
│  2. Query Materials Project API ←─────────────────────┐        │
│  3. Extract & normalize properties                     │        │
│  4. Calculate weighted scores                          │        │
│  5. Rank materials                                     │        │
│  6. Format for frontend                                │        │
└─────────────────────────┬───────────────────────────────────────┘
                          │                              │
                          ▼                              │
              ┌───────────────────────┐                  │
              │   Ranked Materials    │                  │
              │  [                    │        Materials │
              │    {                  │         Project  │
              │      "formula": "..", │           API    │
              │      "score": 55.25,  │                  │
              │      "Strength": 100, │                  │
              │      ...              │                  │
              │    }                  │                  │
              │  ]                    │                  │
              └───────────┬───────────┘                  │
                          │                              │
                          ▼                              │
┌─────────────────────────────────────────────────────────────────┐
│                      FRONTEND                                   │
│    Display materials as cards, charts, battle arena UI         │
└─────────────────────────────────────────────────────────────────┘
```

## 🧩 Component Details

### Core: `material_arena.py`

```python
class MaterialArena:
    # Main methods
    query_and_rank(config)      # Main pipeline
    format_for_frontend(mats)   # Convert to battle stats
    
    # Internal methods
    _query_materials()          # Query MP API
    _convert_filters()          # Format filters
    _score_and_rank()           # Score & sort
```

**Key Features:**
- ✅ Flexible JSON input
- ✅ Automatic nested object handling
- ✅ Weighted scoring with normalization
- ✅ Robust error handling

### API: `arena_api.py`

```
Endpoints:
  POST /battle/topk        → Raw materials with scores
  POST /battle/formatted   → Battle stats (0-100 scale)
  GET  /health            → Health check
  GET  /                  → API info
  GET  /docs              → Interactive docs
```

### Examples: `examples.py`

```
6 predefined examples:
  1. Pool floor (silicates)
  2. Aerospace (lightweight & strong)
  3. Solar cells (semiconductors)
  4. Heat sinks (thermal conductors)
  5. Battle stats formatting
  6. Complex filters
```

### Utils: `utils.py`

```bash
Commands:
  python3 utils.py fields                  # List all MP fields
  python3 utils.py inspect mp-149          # Inspect material
  python3 utils.py compare mp-1 mp-2 mp-3  # Compare materials
  python3 utils.py search SiO2             # Search by formula
```

## 🎨 Example Configs

Located in `example_configs/`:

| Config | Description | Filters |
|--------|-------------|---------|
| `pool_floor.json` | Strong silicates | Si+O, stable, strong |
| `solar_cell.json` | Semiconductors | Band gap 1-2 eV |
| `lightweight_strong.json` | Aerospace | Low density, high strength |

## 📝 JSON Config Format

```json
{
  "use_case": "identifier",
  
  "mp_filters": {
    // Materials Project query filters
    "elements": ["Si", "O"],      // Element filters
    "is_stable": true,             // Boolean filters
    "band_gap": [1.0, 2.0],       // Range filters
    "density": [null, 5.0]        // Open-ended ranges
  },
  
  "fields": [
    // Properties to retrieve
    "material_id",
    "formula_pretty",
    "density",
    "bulk_modulus"
  ],
  
  "weights": {
    // Scoring weights
    "bulk_modulus": 0.4,    // Positive = maximize
    "density": -0.3         // Negative = minimize
  },
  
  "limit": 16  // Top N results
}
```

## 🎯 Your Responsibilities

As the **Backend Developer**, you handle:

✅ **Input**: Receive JSON config (from teammate's LLM)
```json
{
  "use_case": "pool_floor",
  "mp_filters": {...},
  "fields": [...],
  "weights": {...}
}
```

✅ **Processing**: 
- Query Materials Project API
- Score & rank materials
- Format results

✅ **Output**: Return ranked materials
```json
{
  "materials": [
    {
      "formula_pretty": "ZrSiO4",
      "score": 55.25,
      "Strength": 100.0,
      "Endurance": 99.01
    }
  ]
}
```

## 🤝 Team Integration Points

### With Teammate (LLM Developer)

**Agreement needed:**
- ✅ JSON format (already defined)
- ✅ Available filters (from `mp_api.md`)
- ✅ Available fields (use `utils.py fields`)
- ✅ Weight conventions (positive/negative)

**Testing together:**
```bash
# 1. They give you sample LLM outputs
# 2. You test with: python3 quickstart.py
# 3. Verify results make sense
# 4. Iterate
```

### With Frontend Developer

**API Endpoint:**
```
POST http://localhost:8000/battle/formatted
Content-Type: application/json

{ ...config... }
```

**Response Format:**
```json
{
  "use_case": "pool_floor",
  "count": 16,
  "materials": [
    {
      "material_id": "mp-4820",
      "formula_pretty": "ZrSiO4",
      "score": 55.25,          // Overall (0-100)
      "Strength": 100.0,        // Battle stat (0-100)
      "Endurance": 99.01,       // Battle stat (0-100)
      ...
    }
  ]
}
```

## 🔥 Power User Tips

### Batch Processing
```python
configs = [config1, config2, config3]
arena = MaterialArena(api_key)

for config in configs:
    results = arena.query_and_rank(config)
    # Process results...
```

### Custom Battle Stats
```python
custom_mapping = {
    'thermal_conductivity': 'Heat',
    'elastic_modulus': 'Flexibility',
    'hardness': 'Toughness'
}
formatted = arena.format_for_frontend(results, custom_mapping)
```

### Debugging
```python
# See all available MP fields
from utils import get_available_fields
fields = get_available_fields()

# Validate config before running
from utils import validate_config
result = validate_config(config)
print(result['errors'])
print(result['warnings'])
```

## 🎓 Learning Path

**Day 1: Get Familiar**
```bash
1. python3 test_system.py        # Verify setup
2. python3 quickstart.py         # Try examples
3. python3 examples.py           # See code examples
```

**Day 2: Deep Dive**
```bash
1. Read README.md                # Full documentation
2. python3 utils.py fields       # Explore MP API
3. Modify example_configs/       # Create custom configs
```

**Day 3: Integration**
```bash
1. python3 arena_api.py          # Start API
2. Test with curl/Postman        # API testing
3. Connect with teammate         # Test LLM outputs
```

## 📊 Performance Notes

**Query Speed:**
- Small queries (<100 materials): ~1-2 seconds
- Large queries (>1000 materials): ~5-10 seconds
- Rate limit: 25 requests/second (MP API)

**Optimization Tips:**
- Use specific filters to reduce dataset size
- Request only needed fields
- Cache results for repeated queries

## 🐛 Common Issues & Solutions

| Issue | Solution |
|-------|----------|
| "No materials found" | Relax filters or check validity |
| "API rate limit" | Add delays or use more specific filters |
| "Property None" | System handles automatically |
| "Nested object error" | Fixed! (VRH extraction implemented) |

## 🎉 You're All Set!

Everything is:
- ✅ Installed
- ✅ Tested
- ✅ Documented
- ✅ Ready to use

**Next Step:** `python3 quickstart.py` 🚀

