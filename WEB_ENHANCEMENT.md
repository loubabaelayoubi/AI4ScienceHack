# 🌐 Web Enhancement Feature

## Overview

The Materials Battle Arena now includes **web enhancement** powered by Perplexity AI's Search API! This feature adds real-world information from the web to your material search results.

## 🎯 What It Does

For each top-ranked material, the system:
1. Searches the web for real-world information
2. Finds articles, papers, and resources about the material
3. Adds summaries, URLs, and snippets to the results
4. Provides context about actual applications and uses

## 🚀 Quick Start

### 1. Setup

Get a free Perplexity API key from: https://www.perplexity.ai/

```bash
export PERPLEXITY_API_KEY="your_key_here"
```

### 2. Run Demo

```bash
python3 examples/scripts/web_enhanced_demo.py
```

This runs 4 demos:
1. Touchscreen materials
2. Solar cell materials  
3. Multi-query batch search
4. Trusted scientific sources

Or run a specific demo:
```bash
python3 examples/scripts/web_enhanced_demo.py 1  # Touchscreen demo
```

## 💻 Usage in Code

### Basic Enhancement

```python
from src.material_arena import MaterialArena
from src.web_enhancer import MaterialWebEnhancer

# 1. Get materials from Materials Project
arena = MaterialArena(mp_api_key)
materials = arena.query_and_rank(config)

# 2. Enhance with web search
enhancer = MaterialWebEnhancer(perplexity_api_key)
enhanced = enhancer.enhance_materials(
    materials,
    use_case="smartphone touchscreen",
    max_results_per_material=3
)

# 3. Access web info
for mat in enhanced[:3]:
    print(f"{mat['formula_pretty']}: ELO {mat['elo']}")
    
    for result in mat['web_info']['results']:
        print(f"  - {result['title']}")
        print(f"    {result['url']}")
```

### Multi-Query Search (Faster!)

Search for multiple materials at once:

```python
enhancer = MaterialWebEnhancer(api_key)

# Searches all materials in one API call
results_map = enhancer.search_multi_materials(
    materials,
    use_case="solar cell applications"
)

# Access results by formula
for mat in materials:
    formula = mat['formula_pretty']
    if formula in results_map:
        web_results = results_map[formula]
        print(f"{formula}: {len(web_results)} sources found")
```

### Trusted Scientific Sources

Search only from peer-reviewed journals:

```python
enhancer = MaterialWebEnhancer(api_key)

applications = enhancer.get_material_applications(
    "SiO2",
    focus_domains=[
        "sciencedirect.com",
        "nature.com",
        "springer.com",
        "wiley.com"
    ]
)

for app in applications:
    print(f"{app['title']}")
    print(f"From: {app['url']}")
```

## 📊 Example Output

```
================================================================================
1. YF3 (mp-2416) - ELO: 6403.0
================================================================================

🌐 Web Information (Found 3 sources):

  [1] Ionic Transportation and Dielectric Properties of YF3:Eu3+ Nanocrystals
      URL: https://pmc.ncbi.nlm.nih.gov/articles/PMC6315919/
      The ionic transportation and dielectric properties of YF3:Eu3+ 
      nanocrystals are investigated by AC impedance spectroscopy...

  [2] Yttrium Fluoride (YF3) Evaporation Material
      URL: https://www.attelements.com/evaporation-materials/...
      Yttrium Fluoride (YF3) is a high purity refractory material 
      typically used as an evaporation source in Physical Vapor 
      Deposition (PVD) processes...

  [3] Yttrium Fluoride Powder (YF3), CAS NO 13709-49-4
      URL: https://cgmaterial.com/products/yttrium-fluoride-powder-yf3

📊 Properties:
  band_gap: 7.546
  energy_above_hull: 0.0
  formation_energy_per_atom: -4.469
```

## 🎯 Features

### 1. Automatic Enhancement
- Enhances top 5 materials automatically
- Searches relevant applications and uses
- Context-aware queries based on use case

### 2. Multi-Query Batch Processing
- Search multiple materials in one API call
- Up to 5 materials per batch
- Faster than individual searches

### 3. Domain Filtering
- Limit to trusted scientific sources
- Filter by specific websites
- Focus on peer-reviewed content

### 4. Smart Query Building
- Uses material formula + use case
- Optimizes for relevant results
- Filters out irrelevant information

## 🔧 API Methods

### `MaterialWebEnhancer`

**Main class for web enhancement**

#### `__init__(api_key)`
Initialize with Perplexity API key

#### `enhance_materials(materials, use_case, max_results_per_material=3)`
Enhance materials with web search
- `materials`: List from Materials Project
- `use_case`: Application context  
- `max_results_per_material`: Web results per material

Returns: Enhanced materials with `web_info` field

#### `search_multi_materials(materials, use_case)`
Batch search for multiple materials (faster)
- `materials`: List of top materials (max 5)
- `use_case`: Application context

Returns: Dict mapping formulas to search results

#### `get_material_applications(formula, focus_domains=None)`
Search from trusted scientific sources
- `formula`: Chemical formula
- `focus_domains`: List of allowed domains

Returns: List of applications from trusted sources

### Helper Function

#### `format_enhanced_results(materials)`
Format enhanced materials for display
- `materials`: Enhanced materials with web_info

Returns: Formatted string ready to print

## 📝 Configuration

### Environment Variables

```bash
# Required
export PERPLEXITY_API_KEY="your_key_here"

# Optional - Materials Project
export MP_API_KEY="your_mp_key"
```

### In Code

```python
# From environment
enhancer = MaterialWebEnhancer()  # Uses PERPLEXITY_API_KEY

# Explicit
enhancer = MaterialWebEnhancer(api_key="your_key")
```

## 🎨 Use Cases

### 1. Research & Development
Find real-world applications and research papers for candidate materials

### 2. Market Analysis
Discover commercial suppliers and industrial uses

### 3. Safety & Regulations
Check safety data and regulatory information

### 4. Cost Estimation
Find pricing information and availability

### 5. Alternative Materials
Discover similar materials used in industry

## 🚀 Advanced Usage

### Custom Search Queries

```python
enhancer = MaterialWebEnhancer(api_key)

# Custom query building
query = f"SiO2 optical properties laser applications"
search = enhancer.client.search.create(
    query=query,
    max_results=5,
    max_tokens_per_page=2048
)

for result in search.results:
    print(result.title)
```

### Regional Search

```python
# Search for US-specific information
search = enhancer.client.search.create(
    query="graphene commercial suppliers",
    country="US",  # ISO country code
    max_results=10
)
```

### Domain Filtering

```python
# Only search academic sources
search = enhancer.client.search.create(
    query="carbon nanotubes synthesis",
    search_domain_filter=[
        "sciencedirect.com",
        "nature.com",
        "science.org"
    ],
    max_results=10
)
```

## 💡 Tips

1. **Use specific use cases** - Better queries = better results
2. **Limit to top materials** - Avoid rate limits, focus on winners
3. **Cache results** - Save web searches for later use
4. **Batch when possible** - Multi-query is faster
5. **Filter domains** - Focus on relevant sources

## 🔒 Rate Limits

Perplexity API limits:
- Free tier: Check Perplexity docs
- Recommended: Max 5 materials per search
- Use batch processing for efficiency

## 🐛 Troubleshooting

### Issue: "API key required"
**Solution:** Set `PERPLEXITY_API_KEY` environment variable

### Issue: Rate limit exceeded
**Solution:** Reduce number of materials or add delays

### Issue: No results found
**Solution:** Try broader search terms or different use case

### Issue: Irrelevant results
**Solution:** Use domain filtering or more specific queries

## 📚 Resources

- [Perplexity API Docs](https://docs.perplexity.ai/)
- [Get API Key](https://www.perplexity.ai/)
- [Materials Project](https://materialsproject.org/)

## 🎉 What's New

**Version 2.0** - Web Enhancement
- ✅ Perplexity AI integration
- ✅ Real-world information search
- ✅ Multi-query batch processing
- ✅ Domain filtering
- ✅ Trusted source searches
- ✅ Smart query building

---

**Ready to enhance your materials!** 🚀🌐

