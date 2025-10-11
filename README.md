# ⚔️ Materials Battle Arena

> A backend system for querying and ranking materials from the Materials Project API using **ELO ratings**.

Materials compete in a tournament where their properties determine match outcomes. The best materials rise to the top through ELO ratings, just like in chess!

## 🚀 Quick Start

```bash
# 1. Install dependencies
pip install -r requirements.txt

# 2. Run interactive demo
python3 examples/scripts/quickstart.py

# 3. Or try examples
python3 examples/scripts/examples.py
```

## 📁 Project Structure

```
.
├── src/                    # Core source code
│   ├── material_arena.py   # Main MaterialArena class (ELO system)
│   └── arena_api.py        # FastAPI REST API
│
├── examples/               # Examples and demos
│   ├── scripts/
│   │   ├── quickstart.py   # Interactive CLI ⭐ Start here!
│   │   └── examples.py     # 6 example use cases
│   └── configs/            # Example JSON configurations
│       ├── pool_floor.json
│       ├── solar_cell.json
│       └── lightweight_strong.json
│
├── tests/                  # Testing
│   └── test_system.py      # Complete system tests
│
├── tools/                  # Utility scripts
│   └── utils.py            # Debugging & exploration tools
│
├── notebooks/              # Jupyter notebooks
│   └── mpi_api.ipynb       # API exploration
│
├── docs/                   # Documentation
│   ├── GETTING_STARTED.md  # Quick start guide
│   ├── README.md           # Full documentation
│   ├── PROJECT_SUMMARY.md  # Technical details
│   ├── PROJECT_MAP.md      # Visual overview
│   ├── instructions.md     # Original hackathon instructions
│   └── mp_api.md          # Materials Project API reference
│
├── requirements.txt        # Python dependencies
└── .gitignore             # Git ignore rules
```

## 🎯 What It Does

1. **Receives** JSON configuration (from LLM or manual input)
2. **Queries** Materials Project API with filters
3. **Competes** materials in round-robin ELO tournament
4. **Returns** top-ranked materials with ELO ratings

### ELO Rating System 🏆

Instead of simple scores, materials now have **ELO ratings** (like chess players!):
- Start at 1500 ELO
- Compete in pairwise matches
- Better properties = higher probability of winning
- Winners gain ELO, losers lose ELO
- Final ranking by ELO rating

**Why ELO?** Makes it perfect for future "battle" features where materials can literally compete!

## 💡 Usage Examples

### Python Library

```python
from src.material_arena import MaterialArena

config = {
    "use_case": "pool_floor",
    "mp_filters": {"elements": ["Si", "O"], "is_stable": True},
    "fields": ["material_id", "formula_pretty", "bulk_modulus"],
    "weights": {"bulk_modulus": 0.5},
    "limit": 10
}

arena = MaterialArena("your_api_key")
results = arena.query_and_rank(config)

# Top material by ELO
print(f"{results[0]['formula_pretty']}: ELO {results[0]['elo']}")
```

### REST API

```bash
# Start server
python3 src/arena_api.py

# Query materials
curl -X POST "http://localhost:8000/battle/formatted" \
  -H "Content-Type: application/json" \
  -d @examples/configs/pool_floor.json
```

### Command Line Tools

```bash
# Interactive CLI
python3 examples/scripts/quickstart.py

# Run specific example
python3 examples/scripts/examples.py 1

# Inspect a material
python3 tools/utils.py inspect mp-149

# Compare materials
python3 tools/utils.py compare mp-149 mp-66

# Run tests
python3 tests/test_system.py
```

## 📊 JSON Config Format

```json
{
  "use_case": "identifier",
  "mp_filters": {
    "elements": ["Si", "O"],
    "is_stable": true,
    "band_gap": [1.0, 2.0]
  },
  "fields": [
    "material_id",
    "formula_pretty",
    "bulk_modulus"
  ],
  "weights": {
    "bulk_modulus": 0.5,
    "density": -0.3
  },
  "limit": 16
}
```

**Weights:**
- Positive = higher is better (e.g., strength)
- Negative = lower is better (e.g., density)

## 🎮 Battle Arena Features

Perfect for gamifying material selection:

- ✅ **ELO Ratings** - Like competitive games
- ✅ **Round-robin Tournament** - Every material competes
- ✅ **Match History** - Track wins/losses
- ✅ **Future-ready** - Can implement actual "battles" (chess matches, etc.)

## 📚 Documentation

- **Quick Start**: [`docs/GETTING_STARTED.md`](docs/GETTING_STARTED.md)
- **Full Documentation**: [`docs/README.md`](docs/README.md)
- **Technical Details**: [`docs/PROJECT_SUMMARY.md`](docs/PROJECT_SUMMARY.md)
- **Visual Map**: [`docs/PROJECT_MAP.md`](docs/PROJECT_MAP.md)

## 🔧 Key Features

✅ Flexible JSON-based configuration  
✅ ELO rating system for competitive ranking  
✅ Automatic property extraction (handles nested objects)  
✅ REST API with CORS support  
✅ Interactive CLI for testing  
✅ Comprehensive documentation  
✅ Full test suite  

## 🧪 Testing

```bash
# Run complete test suite
python3 tests/test_system.py

# Should see: ✓ ALL TESTS PASSED (7/7)
```

## 🤝 Integration

### With LLM (Teammate)
Your teammate's LLM generates JSON configs → You process them → Return ELO-ranked materials

### With Frontend
Use the REST API endpoint `/battle/formatted` for frontend-ready data with ELO ratings.

## 📈 Example Output

```json
{
  "materials": [
    {
      "material_id": "mp-6174",
      "formula_pretty": "Mg2Al4Si5O18",
      "elo": 3030.7,
      "Strength": 89.2,
      "Endurance": 76.4
    },
    {
      "material_id": "mp-6824",
      "formula_pretty": "Na2ZrSi4O11",
      "elo": 2920.4,
      "Strength": 65.1,
      "Endurance": 2.0
    }
  ]
}
```

## 🎓 Learn More

Check out the [`docs/`](docs/) folder for:
- Detailed usage guides
- API references
- Technical architecture
- Example configurations

## 📝 License

MIT License - Free for hackathon use!

---

**Ready to compete?** Run `python3 examples/scripts/quickstart.py` to get started! 🚀⚔️

