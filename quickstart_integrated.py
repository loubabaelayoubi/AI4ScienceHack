#!/usr/bin/env python3
"""
Quick Start for Integrated Materials Battle Arena
Just input a prompt and get materials!
"""

from integrated_arena import IntegratedMaterialsArena


def main():
    """Simple interactive prompt."""
    arena = IntegratedMaterialsArena()
    
    print("="*80)
    print("🎮 Materials Battle Arena - Integrated System")
    print("="*80)
    print("\nJust describe what material you need in natural language!")
    print("\nExamples:")
    print("  • Find a transparent, conductive material for touchscreens")
    print("  • I need a lightweight but strong material for aerospace")
    print("  • Find materials for pool flooring")
    print("  • Find a material that keeps heat for my roof")
    print("\n" + "="*80 + "\n")
    
    # Get user input
    prompt = input("What material do you need? ")
    
    if not prompt.strip():
        print("\n❌ No prompt provided. Using example...")
        prompt = "Find a transparent, conductive material for touchscreens"
        print(f"Example prompt: {prompt}\n")
    
    # Get number of results
    try:
        limit_input = input("\nHow many materials do you want? [default: 5] ")
        limit = int(limit_input) if limit_input.strip() else 5
    except ValueError:
        limit = 5
    
    print(f"\n{'='*80}\n")
    
    # Search
    result = arena.search_materials(prompt, limit=limit)
    
    # Display results
    print("\n" + "="*80)
    print(f"📋 {result['config']['use_case']}")
    print("="*80)
    
    print(f"\n🏆 Top {len(result['materials'])} Materials:\n")
    
    for i, mat in enumerate(result['materials'], 1):
        print(f"{i}. {mat['formula_pretty']} ({mat['material_id']})")
        print(f"   ELO Rating: {mat['elo']}")
        
        # Show key properties
        interesting_props = ['band_gap', 'density', 'bulk_modulus', 'shear_modulus', 
                            'energy_above_hull', 'formation_energy_per_atom']
        
        for prop in interesting_props:
            if prop in mat and mat[prop] is not None:
                if isinstance(mat[prop], float):
                    print(f"   {prop}: {mat[prop]:.3f}")
                else:
                    print(f"   {prop}: {mat[prop]}")
        print()
    
    # Show the generated config
    print("\n" + "-"*80)
    print("📊 Generated Search Configuration:")
    print("-"*80)
    print(f"Filters: {list(result['config']['mp_filters'].keys())}")
    print(f"Properties scored: {list(result['config']['weights'].keys())}")
    print(f"Fields retrieved: {len(result['config']['fields'])}")
    
    print("\n✅ Done!")


if __name__ == "__main__":
    main()

