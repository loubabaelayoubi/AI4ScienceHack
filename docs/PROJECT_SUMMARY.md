# Materials Battle Arena - Project Summary

## 🎯 Project Overview

This backend system enables **flexible querying and ranking of materials** from the Materials Project API based on weighted property criteria. It's designed for the Materials Battle Arena hackathon project where materials "compete" based on their suitability for specific use cases.

## 📁 Project Structure

```
.
├── material_arena.py      # Core backend logic (MaterialArena class)
├── arena_api.py           # FastAPI REST API wrapper
├── examples.py            # Example queries and use cases
├── utils.py              # Utility functions and debugging tools
├── quickstart.py         # Interactive CLI for quick testing
├── requirements.txt       # Python dependencies
├── README.md             # Full documentation
├── PROJECT_SUMMARY.md    # This file
│
├── instructions.md        # Original hackathon instructions
├── mp_api.md             # Materials Project API reference
└── mpi_api.ipynb         # Notebook for API exploration
```

## 🔑 Key Components

### 1. `material_arena.py` - Core Backend

**Class: `MaterialArena`**

Main functionality:
- `query_and_rank(config)` - Main pipeline: query → score → rank
- `_query_materials()` - Flexible API querying with filter translation
- `_score_and_rank()` - Weighted scoring and normalization
- `format_for_frontend()` - Convert to battle stats format

**Key Features:**
- ✅ Flexible JSON-based configuration
- ✅ Automatic handling of nested objects (bulk_modulus, shear_modulus)
- ✅ Property normalization and weighted scoring
- ✅ Robust error handling for missing/invalid data
- ✅ Frontend-ready output formatting

### 2. `arena_api.py` - REST API

**FastAPI Endpoints:**
- `POST /battle/topk` - Raw materials with scores
- `POST /battle/formatted` - Battle stats format (0-100 scale)
- `GET /health` - Health check
- `GET /` - API info

**Features:**
- ✅ CORS enabled for frontend integration
- ✅ Pydantic validation
- ✅ Interactive docs at `/docs`
- ✅ Error handling with HTTP status codes

**To run:**
```bash
python3 arena_api.py
# Access at http://localhost:8000
```

### 3. `examples.py` - Demonstrations

**6 Example Use Cases:**
1. Pool floor materials (silicates, strong & stable)
2. Aerospace materials (lightweight & strong)
3. Solar cell semiconductors (optimal band gap)
4. Thermal conductors (high conductivity metals)
5. Battle stats formatting
6. Complex filters (element exclusion, etc.)

**Usage:**
```bash
python3 examples.py        # Run all
python3 examples.py 3      # Run example 3
```

### 4. `utils.py` - Utilities

**Functions:**
- `get_available_fields()` - List all MP API fields
- `inspect_material(mp_id)` - Detailed material view
- `compare_materials([ids])` - Side-by-side comparison
- `search_by_formula()` - Find materials by formula
- `validate_config()` - Validate JSON config

**Usage:**
```bash
python3 utils.py fields
python3 utils.py inspect mp-149
python3 utils.py compare mp-149 mp-66
```

### 5. `quickstart.py` - Interactive CLI

**Features:**
- 5 predefined example scenarios
- Custom JSON config input
- Interactive results display
- Battle stats visualization option
- Help documentation

**Usage:**
```bash
python3 quickstart.py
```

## 🎮 How It Works

### Input: JSON Configuration

```json
{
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
    "shear_modulus"
  ],
  "weights": {
    "bulk_modulus": 0.4,      // 40% weight, higher is better
    "shear_modulus": 0.3,     // 30% weight, higher is better
    "energy_above_hull": -0.2, // 20% weight, lower is better
    "density": -0.1           // 10% weight, lower is better
  },
  "limit": 16
}
```

### Processing Pipeline

1. **Query Materials Project API**
   - Translate filters to API parameters
   - Handle range filters: `[min, max]`, `[null, max]`, `[min, null]`
   - Request specified fields
   - Extract nested properties (e.g., VRH values from modulus)

2. **Normalize Properties**
   - For each weighted property:
     - Extract valid numeric values
     - Calculate min/max across dataset
     - Normalize to [0, 1] range

3. **Calculate Scores**
   - For each material:
     ```python
     score = Σ(normalized_value × weight) / Σ|weights|
     ```
   - Positive weights: higher values → higher scores
   - Negative weights: lower values → higher scores

4. **Rank & Return**
   - Sort by score (descending)
   - Return top-k materials
   - Include raw values + normalized scores

### Output: Ranked Materials

**Raw format:**
```json
{
  "material_id": "mp-4820",
  "formula_pretty": "ZrSiO4",
  "score": 0.5525,
  "bulk_modulus": 202.03,
  "shear_modulus": 97.007,
  "property_scores": {
    "bulk_modulus": 1.0,
    "shear_modulus": 0.99
  }
}
```

**Battle stats format:**
```json
{
  "material_id": "mp-4820",
  "formula_pretty": "ZrSiO4",
  "score": 55.25,
  "Strength": 100.0,
  "Endurance": 99.01,
  "Weight": 44.56
}
```

## 🔧 Technical Details

### Dependencies

- `mp-api` - Materials Project API client
- `numpy` - Numerical operations & normalization
- `fastapi` - REST API framework
- `uvicorn` - ASGI server
- `pydantic` - Data validation

### Scoring Algorithm Details

**Normalization:**
```python
normalized = (value - min) / (max - min)  # Range: [0, 1]
```

**Weighted Score:**
```python
weighted_score = normalized × weight
final_score = Σ(weighted_scores) / Σ|weights|
```

**Example:**
- Material A: bulk_modulus = 200 GPa (max in dataset)
  - Normalized: 1.0
  - Weight: 0.4
  - Contribution: 1.0 × 0.4 = 0.4

- Material A: density = 5.0 g/cm³ (mid-range)
  - Normalized: 0.5
  - Weight: -0.1 (negative = lower is better)
  - Contribution: 0.5 × (-0.1) = -0.05

### Handling Special Cases

**Nested Objects:**
```python
# Materials Project returns:
bulk_modulus = {
  'voigt': 88.916,
  'reuss': 88.916,
  'vrh': 88.916  # ← We extract this
}

# Our system automatically extracts VRH value
material['bulk_modulus'] = 88.916
```

**Missing Data:**
- Skip `None` values in scoring
- Only use properties available for the material
- Normalize weights by sum of valid weights

**Non-numeric Data:**
- Caught with try/except during float conversion
- Logged but doesn't crash the pipeline

## 🚀 Quick Start Guide

### 1. Install Dependencies
```bash
pip install -r requirements.txt
```

### 2. Set API Key
Update `API_KEY` in the Python files, or use environment variable:
```bash
export MP_API_KEY="your_key_here"
```

### 3. Test with Examples
```bash
# Interactive CLI
python3 quickstart.py

# Run all examples
python3 examples.py

# Specific example
python3 examples.py 3
```

### 4. Use as Python Library
```python
from material_arena import MaterialArena

config = {...}  # Your config
arena = MaterialArena("your_api_key")
results = arena.query_and_rank(config)
```

### 5. Run API Server
```bash
python3 arena_api.py
# Access at http://localhost:8000/docs
```

### 6. Test API with curl
```bash
curl -X POST "http://localhost:8000/battle/formatted" \
  -H "Content-Type: application/json" \
  -d @config.json
```

## 🎯 Integration with Frontend

### Recommended Flow

1. **User Input** → LLM generates JSON config (your teammate's part)
2. **POST to `/battle/formatted`** with config
3. **Receive battle stats** (scores 0-100, friendly names)
4. **Display materials** in battle arena UI

### Frontend Data Format

```javascript
const material = {
  material_id: "mp-4820",
  formula_pretty: "ZrSiO4",
  score: 55.25,           // Overall score (0-100)
  Strength: 100.0,        // Battle stat (0-100)
  Endurance: 99.01,       // Battle stat (0-100)
  Weight: 44.56,          // Battle stat (0-100)
  // ... more stats
}
```

### Example Frontend Integration

```javascript
async function fetchMaterials(config) {
  const response = await fetch('http://localhost:8000/battle/formatted', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(config)
  });
  
  const data = await response.json();
  return data.materials;  // Array of materials with battle stats
}

// Display in cards, charts, etc.
materials.forEach(mat => {
  createMaterialCard(mat);
});
```

## 🧪 Testing & Validation

### Test Scripts

```bash
# Basic functionality
python3 material_arena.py

# All examples
python3 examples.py

# Specific use case
python3 examples.py 2

# Inspect materials
python3 utils.py inspect mp-149

# Compare materials
python3 utils.py compare mp-149 mp-66 mp-4820
```

### API Testing

```bash
# Start server
python3 arena_api.py

# In another terminal
curl http://localhost:8000/health
```

## 📊 Example Results

**Pool Floor Query:**
- Input: Si-O compounds, stable, strong
- Top result: **ZrSiO4** (Zircon)
  - Score: 0.5525
  - Bulk Modulus: 202.03 GPa (100th percentile)
  - Shear Modulus: 97.01 GPa (99th percentile)
  - Energy Above Hull: 0.0 eV/atom (perfectly stable)

## 🔐 Security Notes

**Current Implementation:**
- API key hardcoded (OK for hackathon)

**For Production:**
- Use environment variables
- `.env` file with `python-dotenv`
- Never commit API keys to Git
- Rate limiting on API endpoints
- Input validation and sanitization

## 🐛 Known Issues & Limitations

1. **Rate Limiting:** MP API limits to 25 req/sec
   - Solution: Batch queries, cache results

2. **Large Queries:** Some filters return thousands of materials
   - Solution: More specific filters, pagination

3. **Missing Properties:** Not all materials have all properties
   - Solution: System handles gracefully with None checks

4. **Nested Objects:** Some properties (elasticity) are complex
   - Solution: Automatic VRH extraction implemented

## 🎓 Learning Resources

- [Materials Project API Docs](https://next-gen.materialsproject.org/api)
- [FastAPI Tutorial](https://fastapi.tiangolo.com/tutorial/)
- [Materials Science Basics](https://materialsproject.org/about)

## 🤝 Team Integration

**Your Part (Backend):** ✅ Complete
- [x] Flexible API querying
- [x] Weighted scoring system
- [x] REST API endpoints
- [x] Frontend-ready formatting
- [x] Examples and documentation

**Teammate's Part (LLM):**
- Natural language → JSON config
- Understanding use cases
- Generating appropriate filters/weights

**Integration Point:**
```
User Input → [LLM] → JSON Config → [Your Backend] → Ranked Materials → [Frontend]
```

## 📈 Future Enhancements

- [ ] Caching system for repeated queries
- [ ] More sophisticated scoring algorithms
- [ ] Machine learning for weight optimization
- [ ] Database for storing query history
- [ ] User accounts and saved configurations
- [ ] Advanced filtering (crystal structure, space group)
- [ ] Visualization endpoints (radar charts, histograms)
- [ ] Batch processing for large queries

## 📝 License

MIT License - Free for hackathon use!

