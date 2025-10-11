"""
Example queries for Materials Battle Arena
Demonstrates various use cases and configurations.
"""

import json
import sys
from pathlib import Path

# Add src to path
sys.path.insert(0, str(Path(__file__).parent.parent.parent / 'src'))

from material_arena import MaterialArena


# API Key
API_KEY = "DDiaSo4m2HXgnCfsmh3E2gNMK0UHCZPl"


def example_1_pool_floor():
    """Example: Materials for pool floor - needs to be strong, stable, and water-resistant."""
    print("=" * 80)
    print("EXAMPLE 1: Pool Floor Materials")
    print("=" * 80)
    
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
            "bulk_modulus": 0.4,
            "shear_modulus": 0.3,
            "energy_above_hull": -0.2,
            "density": -0.1
        },
        "limit": 5
    }
    
    arena = MaterialArena(API_KEY)
    results = arena.query_and_rank(config)
    
    print(f"\nFound {len(results)} materials\n")
    for i, mat in enumerate(results, 1):
        print(f"{i}. {mat['formula_pretty']} ({mat['material_id']})")
        print(f"   ELO Rating: {mat.get('elo', 1500)}")
        print(f"   Bulk Modulus: {mat.get('bulk_modulus', 'N/A')} GPa")
        print(f"   Density: {mat.get('density', 'N/A')} g/cm³")
        print()


def example_2_lightweight_strong():
    """Example: Lightweight but strong materials for aerospace."""
    print("=" * 80)
    print("EXAMPLE 2: Lightweight Strong Materials (Aerospace)")
    print("=" * 80)
    
    config = {
        "use_case": "aerospace_structure",
        "mp_filters": {
            "is_stable": True,
            "density": [None, 4.0],  # Low density
            "is_metal": False,
            "energy_above_hull": [None, 0.1]
        },
        "fields": [
            "material_id",
            "formula_pretty",
            "density",
            "bulk_modulus",
            "shear_modulus"
        ],
        "weights": {
            "bulk_modulus": 0.5,   # Strength is critical
            "shear_modulus": 0.3,  # Rigidity matters
            "density": -0.2        # Want low density
        },
        "limit": 5
    }
    
    arena = MaterialArena(API_KEY)
    results = arena.query_and_rank(config)
    
    print(f"\nFound {len(results)} materials\n")
    for i, mat in enumerate(results, 1):
        print(f"{i}. {mat['formula_pretty']} ({mat['material_id']})")
        print(f"   ELO Rating: {mat.get('elo', 1500)}")
        print(f"   Density: {mat.get('density', 'N/A')} g/cm³")
        print(f"   Bulk Modulus: {mat.get('bulk_modulus', 'N/A')} GPa")
        print(f"   Strength-to-Weight: {mat.get('bulk_modulus', 0) / mat.get('density', 1):.2f}")
        print()


def example_3_semiconductors():
    """Example: Semiconductors with optimal band gap for solar cells."""
    print("=" * 80)
    print("EXAMPLE 3: Semiconductors for Solar Cells")
    print("=" * 80)
    
    config = {
        "use_case": "solar_cell",
        "mp_filters": {
            "is_stable": True,
            "band_gap": [1.0, 2.0],  # Optimal range for solar
            "is_metal": False,
            "energy_above_hull": [None, 0.05]
        },
        "fields": [
            "material_id",
            "formula_pretty",
            "band_gap",
            "energy_above_hull",
            "is_gap_direct"
        ],
        "weights": {
            "band_gap": 0.6,  # Want around 1.4 eV (will be in middle of range)
            "energy_above_hull": -0.4  # Stability
        },
        "limit": 5
    }
    
    arena = MaterialArena(API_KEY)
    results = arena.query_and_rank(config)
    
    print(f"\nFound {len(results)} materials\n")
    for i, mat in enumerate(results, 1):
        print(f"{i}. {mat['formula_pretty']} ({mat['material_id']})")
        print(f"   ELO Rating: {mat.get('elo', 1500)}")
        print(f"   Band Gap: {mat.get('band_gap', 'N/A')} eV")
        print(f"   Direct Gap: {mat.get('is_gap_direct', 'N/A')}")
        print(f"   Energy Above Hull: {mat.get('energy_above_hull', 'N/A')} eV/atom")
        print()


def example_4_thermal_conductors():
    """Example: Materials with high thermal conductivity for heat sinks."""
    print("=" * 80)
    print("EXAMPLE 4: Thermal Conductors (Heat Sinks)")
    print("=" * 80)
    
    config = {
        "use_case": "heat_sink",
        "mp_filters": {
            "is_stable": True,
            "is_metal": True,
            "energy_above_hull": [None, 0.1]
        },
        "fields": [
            "material_id",
            "formula_pretty",
            "density",
            "bulk_modulus"
        ],
        "weights": {
            "bulk_modulus": 0.5,  # Thermal conductivity proxy (metals)
            "density": -0.3       # Lower density easier to work with
        },
        "limit": 5
    }
    
    arena = MaterialArena(API_KEY)
    results = arena.query_and_rank(config)
    
    print(f"\nFound {len(results)} materials\n")
    for i, mat in enumerate(results, 1):
        print(f"{i}. {mat['formula_pretty']} ({mat['material_id']})")
        print(f"   ELO Rating: {mat.get('elo', 1500)}")
        print(f"   Density: {mat.get('density', 'N/A')} g/cm³")
        print()


def example_5_formatted_output():
    """Example: Using formatted output for battle stats."""
    print("=" * 80)
    print("EXAMPLE 5: Battle Stats Formatting")
    print("=" * 80)
    
    config = {
        "use_case": "general_purpose",
        "mp_filters": {
            "elements": ["Ti", "O"],
            "is_stable": True,
            "is_metal": False
        },
        "fields": [
            "material_id",
            "formula_pretty",
            "bulk_modulus",
            "shear_modulus",
            "band_gap",
            "density"
        ],
        "weights": {
            "bulk_modulus": 0.3,
            "shear_modulus": 0.3,
            "band_gap": 0.2,
            "density": -0.2
        },
        "limit": 3
    }
    
    arena = MaterialArena(API_KEY)
    results = arena.query_and_rank(config)
    formatted = arena.format_for_frontend(results)
    
    print("\nFormatted for Battle Arena:\n")
    print(json.dumps(formatted, indent=2))


def example_6_custom_filters():
    """Example: Complex filters with element inclusion/exclusion."""
    print("=" * 80)
    print("EXAMPLE 6: Complex Filters")
    print("=" * 80)
    
    config = {
        "use_case": "non_toxic_ceramic",
        "mp_filters": {
            "is_stable": True,
            "is_metal": False,
            "nelements": [2, 3],  # Binary or ternary compounds
            "energy_above_hull": [None, 0.05],
            "band_gap": [2.0, None]  # Insulators
        },
        "fields": [
            "material_id",
            "formula_pretty",
            "nelements",
            "band_gap",
            "density",
            "bulk_modulus"
        ],
        "weights": {
            "band_gap": 0.3,
            "bulk_modulus": 0.4,
            "density": -0.3
        },
        "limit": 5
    }
    
    arena = MaterialArena(API_KEY)
    results = arena.query_and_rank(config)
    
    print(f"\nFound {len(results)} materials\n")
    for i, mat in enumerate(results, 1):
        print(f"{i}. {mat['formula_pretty']} ({mat['material_id']})")
        print(f"   Elements: {mat.get('nelements', 'N/A')}")
        print(f"   Band Gap: {mat.get('band_gap', 'N/A')} eV")
        print(f"   ELO Rating: {mat.get('elo', 1500)}")
        print()


def run_all_examples():
    """Run all examples sequentially."""
    examples = [
        example_1_pool_floor,
        example_2_lightweight_strong,
        example_3_semiconductors,
        example_4_thermal_conductors,
        example_5_formatted_output,
        example_6_custom_filters
    ]
    
    for example in examples:
        try:
            example()
            print("\n")
        except Exception as e:
            print(f"Error in {example.__name__}: {e}")
            print()


if __name__ == "__main__":
    import sys
    
    if len(sys.argv) > 1:
        # Run specific example
        example_num = sys.argv[1]
        example_map = {
            "1": example_1_pool_floor,
            "2": example_2_lightweight_strong,
            "3": example_3_semiconductors,
            "4": example_4_thermal_conductors,
            "5": example_5_formatted_output,
            "6": example_6_custom_filters
        }
        
        if example_num in example_map:
            example_map[example_num]()
        else:
            print("Available examples: 1-6")
            print("Usage: python3 examples.py [1-6]")
    else:
        # Run all examples
        print("Running all examples...")
        print("(Use 'python3 examples.py [1-6]' to run specific example)")
        print()
        run_all_examples()

