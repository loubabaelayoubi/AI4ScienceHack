"""
Test script for the integrated Materials Battle Arena
"""

from integrated_arena import IntegratedMaterialsArena, print_results


def test_single_prompt():
    """Test with a single prompt."""
    arena = IntegratedMaterialsArena()
    
    prompt = "Find a transparent, conductive material suitable for smartphone touchscreens"
    
    print(f"\n{'='*80}")
    print(f"🧪 TEST: Single Prompt Search")
    print(f"{'='*80}\n")
    print(f"USER PROMPT: {prompt}\n")
    
    result = arena.search_materials(prompt, limit=5)
    print_results(result, show_details=True)


def test_multiple_prompts():
    """Test with multiple different prompts."""
    arena = IntegratedMaterialsArena()
    
    prompts = [
        "Find a solid material for my roof that keeps heat",
        "I need a lightweight but strong material for aerospace",
        "Find materials for pool flooring that are strong and stable"
    ]
    
    for prompt in prompts:
        print(f"\n{'='*80}")
        print(f"USER PROMPT: {prompt}")
        print(f"{'='*80}\n")
        
        result = arena.search_materials(prompt, limit=3)
        
        # Show top 3 materials
        for i, mat in enumerate(result['materials'][:3], 1):
            print(f"{i}. {mat['formula_pretty']} (ELO: {mat.get('elo', 'N/A')})")
        
        print()


def test_formatted_output():
    """Test frontend-formatted output."""
    arena = IntegratedMaterialsArena()
    
    prompt = "Find a transparent, conductive material suitable for smartphone touchscreens"
    
    print(f"\n{'='*80}")
    print(f"🎮 TEST: Frontend-Formatted Output")
    print(f"{'='*80}\n")
    
    result = arena.search_and_format(prompt, limit=3)
    
    print(f"Name: {result['name']}")
    print(f"Description: {result['description']}")
    print(f"Found {result['count']} materials\n")
    
    for i, mat in enumerate(result['materials'], 1):
        print(f"{i}. {mat['formula_pretty']}")
        print(f"   ELO: {mat.get('elo', 'N/A')}")
        
        # Show battle stats
        battle_stats = ['Strength', 'Endurance', 'Intelligence', 'Weight', 'Stability']
        for stat in battle_stats:
            if stat in mat:
                print(f"   {stat}: {mat[stat]:.1f}/100")
        print()


if __name__ == "__main__":
    import sys
    
    if len(sys.argv) > 1:
        test_name = sys.argv[1]
        if test_name == "single":
            test_single_prompt()
        elif test_name == "multiple":
            test_multiple_prompts()
        elif test_name == "formatted":
            test_formatted_output()
        else:
            print(f"Unknown test: {test_name}")
            print("Available tests: single, multiple, formatted")
    else:
        # Run all tests
        print("\n🧪 RUNNING ALL INTEGRATION TESTS\n")
        test_single_prompt()
        test_multiple_prompts()
        test_formatted_output()
        print("\n✅ All tests completed!")

