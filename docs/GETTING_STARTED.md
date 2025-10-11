# 🚀 Getting Started with Materials Battle Arena

Welcome! This guide will help you quickly get up and running with the Materials Battle Arena backend system.

## ✅ System Status

Run the test suite to verify everything is working:

```bash
python3 test_system.py
```

All tests should pass. If they do, you're ready to go! 🎉

## 📚 Quick Links

- **Full Documentation**: See `README.md`
- **Project Details**: See `PROJECT_SUMMARY.md`
- **API Reference**: See `mp_api.md`

## 🎯 What You Have

A complete backend system that:
1. Takes JSON configurations (from your teammate's LLM)
2. Queries the Materials Project API
3. Scores and ranks materials based on weighted properties
4. Returns ranked materials ready for your frontend

## 💡 3 Ways to Use the System

### Option 1: Interactive CLI (Easiest!)

```bash
python3 quickstart.py
```

This launches an interactive menu where you can:
- Choose from 5 predefined examples
- Enter custom JSON configs
- See results immediately

Perfect for testing and exploring!

### Option 2: Python Library (Most Flexible)

```python
from material_arena import MaterialArena

# Your JSON config (from LLM or manual)
config = {
    "use_case": "pool_floor",
    "mp_filters": {
        "elements": ["Si", "O"],
        "is_stable": True,
        "energy_above_hull": [None, 0.05]
    },
    "fields": [
        "material_id", "formula_pretty", 
        "density", "bulk_modulus", "shear_modulus"
    ],
    "weights": {
        "bulk_modulus": 0.4,
        "shear_modulus": 0.3,
        "energy_above_hull": -0.2
    },
    "limit": 16
}

# Query and rank
arena = MaterialArena("your_api_key")
results = arena.query_and_rank(config)

# Results are sorted by score
for mat in results[:5]:
    print(f"{mat['formula_pretty']}: {mat['score']:.3f}")
```

### Option 3: REST API (Best for Frontend)

Start the server:
```bash
python3 arena_api.py
```

Then use any HTTP client:

```bash
curl -X POST "http://localhost:8000/battle/formatted" \
  -H "Content-Type: application/json" \
  -d @example_configs/pool_floor.json
```

Or from JavaScript:
```javascript
const response = await fetch('http://localhost:8000/battle/formatted', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(config)
});
const data = await response.json();
console.log(data.materials);
```

## 🎓 Learning by Example

### Example 1: Run a Predefined Query

```bash
python3 examples.py 1
```

This runs the "pool floor" example and shows you the results.

### Example 2: Use a JSON Config File

```bash
python3 -c "
import json
from material_arena import MaterialArena

with open('example_configs/solar_cell.json') as f:
    config = json.load(f)

arena = MaterialArena('your_api_key')
results = arena.query_and_rank(config)

for mat in results[:3]:
    print(f'{mat[\"formula_pretty\"]}: {mat[\"score\"]:.3f}')
"
```

### Example 3: Inspect a Specific Material

```bash
python3 utils.py inspect mp-149
```

Shows detailed properties for Silicon (mp-149).

### Example 4: Compare Materials

```bash
python3 utils.py compare mp-149 mp-66
```

Side-by-side comparison of Silicon and Diamond.

## 📋 JSON Config Format

Your teammate's LLM generates this format:

```json
{
  "use_case": "identifier",
  
  "mp_filters": {
    // Query filters
    "elements": ["Si", "O"],        // At least these elements
    "is_stable": true,               // Boolean filters
    "band_gap": [1.0, 2.0],         // Range: [min, max]
    "density": [null, 5.0],         // Open-ended: [null, max]
    "energy_above_hull": [0, 0.1]   // Stability threshold
  },
  
  "fields": [
    // What properties to retrieve
    "material_id",
    "formula_pretty",
    "density",
    "bulk_modulus",
    "shear_modulus"
  ],
  
  "weights": {
    // How to score materials
    "bulk_modulus": 0.4,      // Positive = higher is better
    "shear_modulus": 0.3,     // (40% + 30% = 70% for strength)
    "density": -0.3           // Negative = lower is better
  },
  
  "limit": 16  // Top N results
}
```

## 🎮 Understanding Weights

Weights determine material ranking:

**Positive weights** → Higher values score better
- Example: `"bulk_modulus": 0.5` means we want strong materials

**Negative weights** → Lower values score better  
- Example: `"density": -0.3` means we want lightweight materials

**Weight magnitude** = Relative importance
- `0.5` is more important than `0.1`
- Sum of weights is normalized, so absolute values matter relatively

## 🔧 Common Use Cases

### Strong Materials
```python
"weights": {
    "bulk_modulus": 0.4,
    "shear_modulus": 0.4,
    "energy_above_hull": -0.2  # Stability
}
```

### Lightweight & Strong
```python
"weights": {
    "bulk_modulus": 0.5,
    "density": -0.5  # Lower density preferred
}
```

### Semiconductors (Solar)
```python
"mp_filters": {
    "band_gap": [1.0, 2.0],  # Optimal range
    "is_stable": true
},
"weights": {
    "band_gap": 0.6,
    "energy_above_hull": -0.4
}
```

### Thermal Insulators
```python
"mp_filters": {
    "band_gap": [4.0, None],  # Wide gap = insulator
    "density": [None, 3.0]     # Low density
},
"weights": {
    "band_gap": 0.6,
    "density": -0.4
}
```

## 🎯 Integration with Your Team

### Your Teammate (LLM) → You (Backend) → Frontend

1. **Teammate's LLM** takes user input:
   - "I need a material for pool flooring"
   
2. **LLM generates** JSON config:
   ```json
   {
     "use_case": "pool_floor",
     "mp_filters": {...},
     "fields": [...],
     "weights": {...}
   }
   ```

3. **You** receive the JSON and process it:
   ```python
   arena = MaterialArena(api_key)
   results = arena.query_and_rank(config)
   ```

4. **Frontend** receives ranked materials:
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

### REST API Endpoints

**For Raw Data:**
```
POST /battle/topk
→ Returns materials with all properties and scores
```

**For Frontend (Recommended):**
```
POST /battle/formatted  
→ Returns materials with battle stats (0-100 scale)
```

## 🛠️ Troubleshooting

### Issue: "No materials found"

**Possible causes:**
- Filters too restrictive
- Invalid filter combinations
- No materials match criteria

**Solution:** Relax filters or check example configs

### Issue: "API rate limit"

**Cause:** Materials Project limits to 25 requests/second

**Solution:** 
- Use more specific filters
- Add delays between requests
- Cache results locally

### Issue: "Property not found"

**Cause:** Not all materials have all properties

**Solution:** System handles this automatically by skipping None values

## 📊 Testing Your Setup

Quick test:
```bash
# Test 1: Run system tests
python3 test_system.py

# Test 2: Try an example
python3 examples.py 1

# Test 3: Interactive mode
python3 quickstart.py

# Test 4: API (in separate terminals)
python3 arena_api.py
# Then: curl http://localhost:8000/health
```

## 🎨 Next Steps

1. **Coordinate with teammate:**
   - Agree on JSON format (already defined above)
   - Test with sample outputs from their LLM
   - Verify all edge cases work

2. **Integrate with frontend:**
   - Use `/battle/formatted` endpoint
   - Battle stats are normalized to 0-100
   - Easy to visualize with bars, charts, cards

3. **Customize if needed:**
   - Modify battle stat mappings in `format_for_frontend()`
   - Add new scoring algorithms
   - Implement caching for performance

## 💬 Need Help?

Check these files:
- `README.md` - Full documentation
- `PROJECT_SUMMARY.md` - Technical details
- `examples.py` - Code examples
- `utils.py` - Debugging tools

Run interactive help:
```bash
python3 quickstart.py  # Choose 'h' for help
```

## 🎉 You're Ready!

Everything is set up and tested. Your backend can:
- ✅ Accept any valid JSON config
- ✅ Query Materials Project API
- ✅ Score and rank materials
- ✅ Format results for frontend
- ✅ Handle edge cases gracefully

Start with `python3 quickstart.py` to explore! 🚀

