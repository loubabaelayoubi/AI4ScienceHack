"""
Utility functions for Materials Battle Arena
Helper functions for exploring Materials Project API and debugging.
"""

from mp_api.client import MPRester
from typing import List, Dict, Any
import json


API_KEY = "DDiaSo4m2HXgnCfsmh3E2gNMK0UHCZPl"


def get_available_fields() -> List[str]:
    """
    Get all available fields from Materials Project summary endpoint.
    
    Returns:
        List of field names
    """
    with MPRester(API_KEY) as mpr:
        fields = mpr.materials.summary.available_fields
        return fields


def print_available_fields():
    """Print all available fields in a readable format."""
    fields = get_available_fields()
    
    print("=" * 80)
    print(f"AVAILABLE FIELDS ({len(fields)} total)")
    print("=" * 80)
    
    # Categorize fields
    categories = {
        "Basic Info": ["material_id", "formula_pretty", "formula_anonymous", "nsites", 
                       "elements", "nelements", "chemsys", "composition", "composition_reduced"],
        "Structure": ["structure", "symmetry", "volume", "density", "density_atomic"],
        "Stability": ["energy_per_atom", "formation_energy_per_atom", "energy_above_hull", 
                      "is_stable", "equilibrium_reaction_energy_per_atom", "decomposes_to",
                      "uncorrected_energy_per_atom"],
        "Electronic": ["band_gap", "cbm", "vbm", "efermi", "is_gap_direct", "is_metal",
                       "bandstructure", "dos", "dos_energy_up", "dos_energy_down", 
                       "es_source_calc_id"],
        "Magnetic": ["is_magnetic", "ordering", "total_magnetization", 
                     "total_magnetization_normalized_vol", 
                     "total_magnetization_normalized_formula_units",
                     "num_magnetic_sites", "num_unique_magnetic_sites", 
                     "types_of_magnetic_species"],
        "Mechanical": ["bulk_modulus", "shear_modulus", "universal_anisotropy", 
                       "homogeneous_poisson"],
        "Dielectric": ["e_total", "e_ionic", "e_electronic", "n", "e_ij_max"],
        "Surface": ["weighted_surface_energy_EV_PER_ANG2", "weighted_surface_energy",
                    "weighted_work_function", "surface_anisotropy", "shape_factor", 
                    "has_reconstructed"],
        "Other": ["xas", "grain_boundaries", "property_name", "task_ids", "origins",
                  "warnings", "deprecated", "deprecation_reasons", "last_updated",
                  "builder_meta", "possible_species", "has_props", "theoretical", 
                  "database_IDs"]
    }
    
    for category, category_fields in categories.items():
        matching = [f for f in category_fields if f in fields]
        if matching:
            print(f"\n{category}:")
            for field in matching:
                print(f"  - {field}")
    
    # Print any uncategorized fields
    all_categorized = set()
    for cat_fields in categories.values():
        all_categorized.update(cat_fields)
    
    uncategorized = [f for f in fields if f not in all_categorized]
    if uncategorized:
        print(f"\nOther Fields:")
        for field in uncategorized:
            print(f"  - {field}")


def inspect_material(material_id: str, fields: List[str] = None):
    """
    Inspect a specific material and see its properties.
    
    Args:
        material_id: Materials Project ID (e.g., "mp-149")
        fields: Optional list of fields to retrieve. If None, gets common fields.
    """
    if fields is None:
        fields = [
            "material_id", "formula_pretty", "density", "band_gap",
            "bulk_modulus", "shear_modulus", "energy_above_hull",
            "formation_energy_per_atom", "is_stable", "symmetry",
            "nelements", "nsites"
        ]
    
    with MPRester(API_KEY) as mpr:
        docs = mpr.materials.summary.search(
            material_ids=[material_id],
            fields=fields
        )
        
        if not docs:
            print(f"Material {material_id} not found!")
            return
        
        doc = docs[0]
        
        print("=" * 80)
        print(f"MATERIAL: {material_id}")
        print("=" * 80)
        
        for field in fields:
            try:
                value = getattr(doc, field, None)
                
                # Handle special cases
                if field == "bulk_modulus" and value is not None:
                    if hasattr(value, 'vrh'):
                        print(f"{field}: {value.vrh} GPa")
                    else:
                        print(f"{field}: {value}")
                elif field == "shear_modulus" and value is not None:
                    if hasattr(value, 'vrh'):
                        print(f"{field}: {value.vrh} GPa")
                    else:
                        print(f"{field}: {value}")
                elif field == "symmetry" and value is not None:
                    print(f"{field}:")
                    print(f"  Crystal System: {value.crystal_system}")
                    print(f"  Space Group: {value.symbol}")
                    print(f"  Point Group: {value.point_group}")
                else:
                    print(f"{field}: {value}")
            except AttributeError:
                print(f"{field}: Not available")


def validate_config(config: Dict[str, Any]) -> Dict[str, List[str]]:
    """
    Validate a query configuration and return any issues.
    
    Args:
        config: Configuration dictionary
    
    Returns:
        Dictionary with 'errors' and 'warnings' lists
    """
    errors = []
    warnings = []
    
    # Check required fields
    if "mp_filters" not in config:
        errors.append("Missing 'mp_filters' key")
    
    if "fields" not in config:
        errors.append("Missing 'fields' key")
    
    if "weights" not in config:
        warnings.append("Missing 'weights' key - materials will not be scored")
    
    # Check that weighted fields are in requested fields
    if "weights" in config and "fields" in config:
        for weight_field in config["weights"].keys():
            if weight_field not in config["fields"]:
                warnings.append(
                    f"Weighted field '{weight_field}' not in requested fields. "
                    "It will be added automatically."
                )
    
    # Check weight values
    if "weights" in config:
        for field, weight in config["weights"].items():
            if not isinstance(weight, (int, float)):
                errors.append(f"Weight for '{field}' must be numeric, got {type(weight)}")
    
    # Check limit
    if "limit" in config:
        if not isinstance(config["limit"], int) or config["limit"] < 1:
            errors.append("'limit' must be a positive integer")
    
    return {"errors": errors, "warnings": warnings}


def compare_materials(material_ids: List[str], properties: List[str] = None):
    """
    Compare multiple materials side-by-side.
    
    Args:
        material_ids: List of Materials Project IDs
        properties: List of properties to compare
    """
    if properties is None:
        properties = [
            "formula_pretty", "density", "band_gap", 
            "bulk_modulus", "shear_modulus", "energy_above_hull"
        ]
    
    fields = ["material_id"] + properties
    
    with MPRester(API_KEY) as mpr:
        docs = mpr.materials.summary.search(
            material_ids=material_ids,
            fields=fields
        )
    
    print("=" * 80)
    print("MATERIAL COMPARISON")
    print("=" * 80)
    
    # Print header
    print(f"\n{'Property':<25}", end="")
    for doc in docs:
        print(f"{doc.material_id:<20}", end="")
    print()
    print("-" * 80)
    
    # Print each property
    for prop in properties:
        print(f"{prop:<25}", end="")
        for doc in docs:
            value = getattr(doc, prop, None)
            
            # Format value
            if value is None:
                display = "N/A"
            elif prop in ["bulk_modulus", "shear_modulus"]:
                if hasattr(value, 'vrh'):
                    display = f"{value.vrh:.2f} GPa"
                elif isinstance(value, dict) and 'vrh' in value:
                    display = f"{value['vrh']:.2f} GPa"
                elif isinstance(value, (int, float)):
                    display = f"{value:.2f} GPa"
                else:
                    display = str(value)
            elif isinstance(value, float):
                display = f"{value:.4f}"
            else:
                display = str(value)
            
            print(f"{display:<20}", end="")
        print()


def search_by_formula(formula: str, limit: int = 5):
    """
    Search for materials by chemical formula.
    
    Args:
        formula: Chemical formula (e.g., "SiO2", "Li-Fe-O")
        limit: Number of results to return
    """
    with MPRester(API_KEY) as mpr:
        # Try as formula first
        docs = mpr.materials.summary.search(
            formula=formula,
            fields=["material_id", "formula_pretty", "energy_above_hull", "is_stable"]
        )
        
        if not docs:
            # Try as chemical system
            docs = mpr.materials.summary.search(
                chemsys=formula,
                fields=["material_id", "formula_pretty", "energy_above_hull", "is_stable"]
            )
    
    if not docs:
        print(f"No materials found for formula/chemsys: {formula}")
        return
    
    print(f"\nFound {len(docs)} materials for {formula}\n")
    for i, doc in enumerate(docs[:limit], 1):
        stable = "✓" if doc.is_stable else "✗"
        print(f"{i}. {doc.formula_pretty} ({doc.material_id})")
        print(f"   Stable: {stable}")
        print(f"   Energy Above Hull: {doc.energy_above_hull:.4f} eV/atom")


def main():
    """Interactive utility menu."""
    print("\n" + "=" * 80)
    print("MATERIALS BATTLE ARENA - UTILITIES")
    print("=" * 80)
    print("\nAvailable utilities:")
    print("  1. Show available fields")
    print("  2. Inspect material")
    print("  3. Compare materials")
    print("  4. Search by formula")
    print("  5. Validate config")
    print()
    
    choice = input("Enter choice (1-5): ").strip()
    
    if choice == "1":
        print_available_fields()
    
    elif choice == "2":
        mat_id = input("Enter material ID (e.g., mp-149): ").strip()
        inspect_material(mat_id)
    
    elif choice == "3":
        mat_ids = input("Enter material IDs (comma-separated): ").strip().split(",")
        mat_ids = [m.strip() for m in mat_ids]
        compare_materials(mat_ids)
    
    elif choice == "4":
        formula = input("Enter formula or chemical system (e.g., SiO2 or Li-Fe-O): ").strip()
        search_by_formula(formula)
    
    elif choice == "5":
        config_str = input("Paste JSON config: ").strip()
        try:
            config = json.loads(config_str)
            result = validate_config(config)
            print("\nValidation Results:")
            if result["errors"]:
                print("\nErrors:")
                for err in result["errors"]:
                    print(f"  ❌ {err}")
            if result["warnings"]:
                print("\nWarnings:")
                for warn in result["warnings"]:
                    print(f"  ⚠️  {warn}")
            if not result["errors"] and not result["warnings"]:
                print("  ✓ Config is valid!")
        except json.JSONDecodeError:
            print("Invalid JSON!")
    
    else:
        print("Invalid choice!")


if __name__ == "__main__":
    import sys
    
    if len(sys.argv) > 1:
        if sys.argv[1] == "fields":
            print_available_fields()
        elif sys.argv[1] == "inspect" and len(sys.argv) > 2:
            inspect_material(sys.argv[2])
        elif sys.argv[1] == "compare" and len(sys.argv) > 2:
            compare_materials(sys.argv[2:])
        elif sys.argv[1] == "search" and len(sys.argv) > 2:
            search_by_formula(sys.argv[2])
        else:
            print("Usage:")
            print("  python3 utils.py fields")
            print("  python3 utils.py inspect <material_id>")
            print("  python3 utils.py compare <mat_id1> <mat_id2> ...")
            print("  python3 utils.py search <formula>")
    else:
        main()

