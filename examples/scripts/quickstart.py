#!/usr/bin/env python3
"""
Materials Battle Arena - Quickstart Script
Interactive CLI for quickly testing the system.
"""

import json
import sys
from pathlib import Path

# Add src to path
sys.path.insert(0, str(Path(__file__).parent.parent.parent / 'src'))

from material_arena import MaterialArena


API_KEY = "DDiaSo4m2HXgnCfsmh3E2gNMK0UHCZPl"


# Predefined example configs
EXAMPLE_CONFIGS = {
    "1": {
        "name": "Pool Floor",
        "description": "Strong, stable silicates for pool flooring",
        "config": {
            "use_case": "pool_floor",
            "mp_filters": {
                "elements": ["Si", "O"],
                "is_stable": True,
                "energy_above_hull": [None, 0.05],
                "is_metal": False
            },
            "fields": [
                "material_id", "formula_pretty", "density",
                "bulk_modulus", "shear_modulus", "energy_above_hull", "band_gap"
            ],
            "weights": {
                "bulk_modulus": 0.4,
                "shear_modulus": 0.3,
                "energy_above_hull": -0.2,
                "density": -0.1
            },
            "limit": 10
        }
    },
    "2": {
        "name": "Aerospace Materials",
        "description": "Lightweight but strong materials",
        "config": {
            "use_case": "aerospace",
            "mp_filters": {
                "is_stable": True,
                "density": [None, 4.0],
                "is_metal": False
            },
            "fields": [
                "material_id", "formula_pretty", "density",
                "bulk_modulus", "shear_modulus"
            ],
            "weights": {
                "bulk_modulus": 0.5,
                "shear_modulus": 0.3,
                "density": -0.2
            },
            "limit": 10
        }
    },
    "3": {
        "name": "Solar Cell Materials",
        "description": "Semiconductors with optimal band gap (1-2 eV)",
        "config": {
            "use_case": "solar_cell",
            "mp_filters": {
                "is_stable": True,
                "band_gap": [1.0, 2.0],
                "is_metal": False,
                "energy_above_hull": [None, 0.05]
            },
            "fields": [
                "material_id", "formula_pretty", "band_gap",
                "energy_above_hull", "is_gap_direct"
            ],
            "weights": {
                "band_gap": 0.6,
                "energy_above_hull": -0.4
            },
            "limit": 10
        }
    },
    "4": {
        "name": "Thermal Conductors",
        "description": "Metallic materials for heat sinks",
        "config": {
            "use_case": "heat_sink",
            "mp_filters": {
                "is_stable": True,
                "is_metal": True
            },
            "fields": [
                "material_id", "formula_pretty", "density", "bulk_modulus"
            ],
            "weights": {
                "bulk_modulus": 0.5,
                "density": -0.3
            },
            "limit": 10
        }
    },
    "5": {
        "name": "Transparent Ceramics",
        "description": "Wide band gap insulators",
        "config": {
            "use_case": "transparent_ceramic",
            "mp_filters": {
                "is_stable": True,
                "band_gap": [4.0, None],
                "is_metal": False
            },
            "fields": [
                "material_id", "formula_pretty", "band_gap",
                "density", "bulk_modulus"
            ],
            "weights": {
                "band_gap": 0.5,
                "density": -0.3,
                "bulk_modulus": 0.2
            },
            "limit": 10
        }
    }
}


def print_menu():
    """Print the main menu."""
    print("\n" + "="*80)
    print("⚔️  MATERIALS BATTLE ARENA - QUICKSTART")
    print("="*80)
    print("\nChoose an example to run:\n")
    
    for key, example in EXAMPLE_CONFIGS.items():
        print(f"  [{key}] {example['name']}")
        print(f"      {example['description']}")
        print()
    
    print("  [c] Custom JSON config")
    print("  [h] Help & Documentation")
    print("  [q] Quit")
    print()


def print_help():
    """Print help documentation."""
    print("\n" + "="*80)
    print("HELP & DOCUMENTATION")
    print("="*80)
    print("""
This quickstart script helps you query the Materials Project API and rank
materials based on weighted property scoring.

HOW IT WORKS:
1. Select a predefined example or provide custom JSON config
2. The system queries Materials Project with your filters
3. Materials are scored based on weighted properties
4. Results are ranked and displayed

CUSTOM CONFIG FORMAT:
{
  "use_case": "identifier",
  "mp_filters": {
    "elements": ["Si", "O"],        // Element filters
    "is_stable": true,               // Boolean filters
    "band_gap": [1.0, 2.0],         // Range filters
    "density": [null, 5.0]          // Open-ended ranges
  },
  "fields": [                        // Properties to retrieve
    "material_id", "formula_pretty", "density", "bulk_modulus"
  ],
  "weights": {                       // Scoring weights
    "bulk_modulus": 0.4,            // Positive = higher is better
    "density": -0.2                 // Negative = lower is better
  },
  "limit": 10                        // Number of results
}

AVAILABLE FILTERS:
- elements: List of elements (at least these)
- chemsys: Chemical system (e.g., "Li-Fe-O")
- is_stable: Boolean for thermodynamic stability
- is_metal: Boolean for metallic character
- band_gap: [min, max] in eV
- density: [min, max] in g/cm³
- energy_above_hull: [min, max] in eV/atom
- nelements: [min, max] number of elements
- ... and many more (see mp_api.md)

COMMON FIELDS:
- material_id, formula_pretty
- density, band_gap
- bulk_modulus, shear_modulus (automatically extracts VRH)
- energy_above_hull, formation_energy_per_atom
- structure, symmetry

For more info:
- See README.md for full documentation
- Run 'python3 examples.py' for more examples
- Run 'python3 utils.py' for utility tools
""")


def run_query(config, show_formatted=False):
    """
    Run a query with the given config.
    
    Args:
        config: Configuration dictionary
        show_formatted: If True, show battle stats format
    """
    print("\n" + "="*80)
    print(f"QUERYING: {config.get('use_case', 'custom')}")
    print("="*80)
    
    # Show config
    print("\nConfiguration:")
    print(f"  Filters: {len(config.get('mp_filters', {}))} filters")
    print(f"  Fields: {len(config.get('fields', []))} fields")
    print(f"  Weights: {len(config.get('weights', {}))} weighted properties")
    print(f"  Limit: {config.get('limit', 10)} materials")
    
    # Run query
    arena = MaterialArena(API_KEY)
    
    try:
        print("\nQuerying Materials Project API...")
        results = arena.query_and_rank(config)
        
        if not results:
            print("\n⚠️  No materials found matching the criteria!")
            return
        
        print(f"\n✓ Found {len(results)} materials\n")
        
        # Display results
        print("-"*80)
        print(f"{'Rank':<6}{'Formula':<20}{'MP-ID':<15}{'ELO':<10}")
        print("-"*80)
        
        for i, mat in enumerate(results, 1):
            formula = mat.get('formula_pretty', 'N/A')
            mat_id = mat.get('material_id', 'N/A')
            elo = mat.get('elo', 1500)
            print(f"{i:<6}{formula:<20}{mat_id:<15}{elo}")
        
        print("-"*80)
        
        # Show detailed info for top 3
        print("\n" + "="*80)
        print("TOP 3 MATERIALS - DETAILED VIEW")
        print("="*80)
        
        for i, mat in enumerate(results[:3], 1):
            print(f"\n#{i} - {mat['formula_pretty']} ({mat['material_id']})")
            print(f"ELO Rating: {mat.get('elo', 1500)}")
            print("Properties:")
            
            for field in config.get('fields', []):
                if field not in ['material_id', 'formula_pretty', 'elo', 'property_scores']:
                    value = mat.get(field)
                    if value is not None:
                        # Format value nicely
                        if isinstance(value, float):
                            print(f"  {field}: {value:.4f}")
                        else:
                            print(f"  {field}: {value}")
        
        # Show battle stats format if requested
        if show_formatted:
            print("\n" + "="*80)
            print("BATTLE STATS FORMAT (for frontend)")
            print("="*80)
            formatted = arena.format_for_frontend(results[:3])
            print(json.dumps(formatted, indent=2))
        
        # Ask if user wants to see battle stats
        elif len(results) > 0:
            choice = input("\nShow battle stats format? (y/n): ").strip().lower()
            if choice == 'y':
                formatted = arena.format_for_frontend(results[:3])
                print("\n" + "="*80)
                print("BATTLE STATS FORMAT")
                print("="*80)
                print(json.dumps(formatted, indent=2))
        
    except Exception as e:
        print(f"\n❌ Error: {e}")
        import traceback
        traceback.print_exc()


def custom_config():
    """Handle custom JSON config input."""
    print("\n" + "="*80)
    print("CUSTOM CONFIG INPUT")
    print("="*80)
    print("\nOptions:")
    print("  1. Paste JSON directly")
    print("  2. Load from file")
    print("  3. Back to menu")
    
    choice = input("\nChoice (1-3): ").strip()
    
    if choice == "1":
        print("\nPaste your JSON config (press Ctrl+D or Ctrl+Z when done):")
        try:
            lines = []
            while True:
                try:
                    line = input()
                    lines.append(line)
                except EOFError:
                    break
            
            config_str = "\n".join(lines)
            config = json.loads(config_str)
            run_query(config)
            
        except json.JSONDecodeError as e:
            print(f"\n❌ Invalid JSON: {e}")
        except Exception as e:
            print(f"\n❌ Error: {e}")
    
    elif choice == "2":
        filepath = input("\nEnter file path: ").strip()
        try:
            with open(filepath, 'r') as f:
                config = json.load(f)
            run_query(config)
        except FileNotFoundError:
            print(f"\n❌ File not found: {filepath}")
        except json.JSONDecodeError as e:
            print(f"\n❌ Invalid JSON in file: {e}")
        except Exception as e:
            print(f"\n❌ Error: {e}")


def main():
    """Main interactive loop."""
    while True:
        print_menu()
        choice = input("Your choice: ").strip().lower()
        
        if choice == 'q':
            print("\n👋 Goodbye!\n")
            sys.exit(0)
        
        elif choice == 'h':
            print_help()
            input("\nPress Enter to continue...")
        
        elif choice == 'c':
            custom_config()
        
        elif choice in EXAMPLE_CONFIGS:
            example = EXAMPLE_CONFIGS[choice]
            print(f"\n▶ Running: {example['name']}")
            print(f"   {example['description']}")
            run_query(example['config'])
            input("\nPress Enter to continue...")
        
        else:
            print("\n❌ Invalid choice! Please try again.")


if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        print("\n\n👋 Interrupted. Goodbye!\n")
        sys.exit(0)

