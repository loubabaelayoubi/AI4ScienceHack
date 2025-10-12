"""
Integrated Materials Battle Arena
Connects LLM mapping (prompt → JSON) with Materials Arena (JSON → ranked materials)
"""

import os
import sys
from typing import Dict, List, Any

# Add backend to path for imports
sys.path.insert(0, os.path.join(os.path.dirname(__file__), 'backend'))
sys.path.insert(0, os.path.join(os.path.dirname(__file__), 'src'))

# Import LLM mapping
from backend.app.mapping import build_mapping_output

# Import Materials Arena
from src.material_arena import MaterialArena

# Materials Project API key
MP_API_KEY = "DDiaSo4m2HXgnCfsmh3E2gNMK0UHCZPl"


class IntegratedMaterialsArena:
    """Complete pipeline: User prompt → LLM → JSON → Materials → Ranked results"""
    
    def __init__(self, mp_api_key: str = MP_API_KEY):
        """
        Initialize the integrated system.
        
        Args:
            mp_api_key: Materials Project API key
        """
        self.arena = MaterialArena(mp_api_key)
    
    def search_materials(self, user_prompt: str, limit: int = 10) -> Dict[str, Any]:
        """
        Complete pipeline from user prompt to ranked materials.
        
        Args:
            user_prompt: Natural language description of material needs
            limit: Number of top materials to return
        
        Returns:
            Dictionary with:
                - name: Use case name
                - description: Description of the search
                - config: The generated JSON config
                - materials: List of ranked materials with ELO ratings
                - count: Number of materials returned
        """
        print(f"🧠 LLM Processing: '{user_prompt}'")
        
        # Step 1: LLM generates JSON config from prompt
        llm_output = build_mapping_output(user_prompt)
        
        # Extract config from LLM output
        config = llm_output['config']
        config['limit'] = limit
        
        print(f"✅ Generated config for use case: {config['use_case']}")
        print(f"📊 Filters: {len(config['mp_filters'])} filter(s)")
        print(f"📋 Fields: {len(config['fields'])} field(s)")
        print(f"⚖️  Weights: {len(config['weights'])} property weight(s)")
        
        # Step 2: Query and rank materials using the config
        print(f"\n🔍 Querying Materials Project API...")
        ranked_materials = self.arena.query_and_rank(config)
        
        print(f"✅ Found {len(ranked_materials)} materials")
        
        # Step 3: Combine results
        result = {
            "name": llm_output['name'],
            "description": llm_output['description'],
            "config": config,
            "materials": ranked_materials,
            "count": len(ranked_materials)
        }
        
        return result
    
    def search_and_format(self, user_prompt: str, limit: int = 10) -> Dict[str, Any]:
        """
        Complete pipeline with frontend-formatted output.
        
        Args:
            user_prompt: Natural language description
            limit: Number of top materials
        
        Returns:
            Dictionary with formatted battle stats for frontend
        """
        # Get ranked materials
        result = self.search_materials(user_prompt, limit)
        
        # Format for frontend
        print(f"\n🎮 Formatting for battle arena display...")
        formatted_materials = self.arena.format_for_frontend(result['materials'])
        
        return {
            "name": result['name'],
            "description": result['description'],
            "use_case": result['config']['use_case'],
            "count": result['count'],
            "materials": formatted_materials,
            "config": result['config']  # Include for debugging
        }


def print_results(result: Dict[str, Any], show_details: bool = True):
    """Pretty print search results."""
    print("\n" + "="*80)
    print(f"📋 {result['name']}")
    print(f"📝 {result['description']}")
    print("="*80)
    
    materials = result['materials']
    print(f"\n🏆 Top {len(materials)} Materials (Ranked by ELO):\n")
    
    for i, mat in enumerate(materials, 1):
        print(f"{i}. {mat.get('formula_pretty', 'Unknown')} ({mat.get('material_id', 'N/A')})")
        print(f"   ELO Rating: {mat.get('elo', 'N/A')}")
        
        if show_details:
            # Show relevant properties
            for key, value in mat.items():
                if key not in ['material_id', 'formula_pretty', 'elo', 'property_scores'] and value is not None:
                    if isinstance(value, float):
                        print(f"   {key}: {value:.3f}")
                    else:
                        print(f"   {key}: {value}")
        print()


def main():
    """Example usage of the integrated system."""
    
    # Initialize integrated arena
    arena = IntegratedMaterialsArena()
    
    # Example prompts
    prompts = [
        "Find a transparent, conductive material suitable for smartphone touchscreens",
        "Find a solid material for my roof that keeps heat",
        "I need a lightweight but strong material for aerospace applications"
    ]
    
    # Process first prompt
    prompt = prompts[0]
    print(f"\n{'='*80}")
    print(f"USER PROMPT: {prompt}")
    print(f"{'='*80}\n")
    
    # Get results
    result = arena.search_materials(prompt, limit=5)
    
    # Print results
    print_results(result, show_details=True)
    
    # Show frontend-formatted version
    print("\n" + "="*80)
    print("🎮 FRONTEND FORMAT (Battle Stats):")
    print("="*80 + "\n")
    
    formatted_result = arena.search_and_format(prompt, limit=5)
    
    import json
    print(json.dumps(formatted_result['materials'][:3], indent=2))


if __name__ == "__main__":
    main()

