"""
Materials Battle Arena - Backend Pipeline
Queries Materials Project API and ranks materials based on weighted scoring.
"""

import json
from typing import Dict, List, Any, Optional, Tuple
import numpy as np
from mp_api.client import MPRester


class MaterialArena:
    """Main class for querying and ranking materials from Materials Project."""
    
    def __init__(self, api_key: str):
        """
        Initialize MaterialArena with API key.
        
        Args:
            api_key: Materials Project API key
        """
        self.api_key = api_key
    
    def query_and_rank(self, config: Dict[str, Any]) -> List[Dict[str, Any]]:
        """
        Main pipeline: query materials and rank them based on config.
        
        Args:
            config: Configuration dictionary with keys:
                - use_case: string identifier for the use case
                - mp_filters: dict of filters for Materials Project API
                - fields: list of fields to retrieve
                - weights: dict mapping field names to weights
                - limit: number of top materials to return
        
        Returns:
            List of top-k materials with scores and properties
        """
        # Extract config
        mp_filters = config.get('mp_filters', {})
        fields = config.get('fields', [])
        weights = config.get('weights', {})
        limit = config.get('limit', 10)
        
        # Ensure material_id and formula_pretty are always included
        if 'material_id' not in fields:
            fields.append('material_id')
        if 'formula_pretty' not in fields:
            fields.append('formula_pretty')
        
        # Query materials
        materials = self._query_materials(mp_filters, fields)
        
        if not materials:
            return []
        
        # Score and rank materials
        ranked_materials = self._score_and_rank(materials, weights, fields)
        
        # Return top-k
        return ranked_materials[:limit]
    
    def _query_materials(self, mp_filters: Dict[str, Any], fields: List[str]) -> List[Dict[str, Any]]:
        """
        Query Materials Project API with flexible filters.
        
        Args:
            mp_filters: Dictionary of filter parameters
            fields: List of fields to retrieve
        
        Returns:
            List of material dictionaries
        """
        with MPRester(self.api_key) as mpr:
            # Convert filters to API-compatible format
            query_params = self._convert_filters(mp_filters)
            query_params['fields'] = fields
            
            # Query the API
            try:
                docs = mpr.materials.summary.search(**query_params)
            except Exception as e:
                print(f"API Query Error: {e}")
                return []
            
            # Convert docs to dictionaries
            materials = []
            for doc in docs:
                material = {'material_id': str(doc.material_id)}
                
                # Extract all requested fields
                for field in fields:
                    try:
                        value = getattr(doc, field, None)
                        
                        # Handle nested objects (like elasticity)
                        if field == 'bulk_modulus':
                            if value is not None:
                                if hasattr(value, 'vrh'):
                                    material[field] = value.vrh
                                elif isinstance(value, dict) and 'vrh' in value:
                                    material[field] = value['vrh']
                                else:
                                    material[field] = value
                            else:
                                material[field] = None
                        elif field == 'shear_modulus':
                            if value is not None:
                                if hasattr(value, 'vrh'):
                                    material[field] = value.vrh
                                elif isinstance(value, dict) and 'vrh' in value:
                                    material[field] = value['vrh']
                                else:
                                    material[field] = value
                            else:
                                material[field] = None
                        else:
                            material[field] = value
                    except AttributeError:
                        material[field] = None
                
                materials.append(material)
            
            return materials
    
    def _convert_filters(self, mp_filters: Dict[str, Any]) -> Dict[str, Any]:
        """
        Convert filter dictionary to Materials Project API format.
        
        Args:
            mp_filters: Dictionary of filters
        
        Returns:
            Dictionary formatted for MP API
        """
        query_params = {}
        
        for key, value in mp_filters.items():
            # Handle range filters (list with [min, max])
            if isinstance(value, list) and len(value) == 2:
                # Convert [None, max] to (0, max) or [min, None] to (min, None)
                min_val, max_val = value
                query_params[key] = (min_val, max_val)
            else:
                query_params[key] = value
        
        return query_params
    
    def _calculate_base_scores(
        self, 
        materials: List[Dict[str, Any]], 
        weights: Dict[str, float]
    ) -> Dict[str, float]:
        """
        Calculate base weighted scores for materials (used for ELO comparisons).
        
        Args:
            materials: List of material dictionaries
            weights: Dictionary mapping property names to weights
        
        Returns:
            Dictionary mapping material_id to base score
        """
        if not materials or not weights:
            return {mat['material_id']: 0.5 for mat in materials}
        
        # Extract properties for normalization
        properties = {}
        for prop in weights.keys():
            values = []
            for mat in materials:
                val = mat.get(prop)
                # Check if value is numeric and valid
                if val is not None:
                    try:
                        float_val = float(val)
                        if not np.isnan(float_val) and not np.isinf(float_val):
                            values.append(float_val)
                    except (TypeError, ValueError):
                        continue
            
            if values:
                properties[prop] = {
                    'min': np.min(values),
                    'max': np.max(values)
                }
        
        # Calculate base scores for each material
        base_scores = {}
        for material in materials:
            score = 0.0
            valid_weights_sum = 0.0
            property_scores = {}
            
            for prop, weight in weights.items():
                val = material.get(prop)
                
                if val is None or (isinstance(val, float) and np.isnan(val)):
                    continue
                
                if prop not in properties:
                    continue
                
                # Normalize property value
                prop_stats = properties[prop]
                val_range = prop_stats['max'] - prop_stats['min']
                
                if val_range > 0:
                    normalized = (float(val) - prop_stats['min']) / val_range
                else:
                    normalized = 0.5
                
                weighted_score = normalized * weight
                property_scores[prop] = normalized
                score += weighted_score
                valid_weights_sum += abs(weight)
            
            # Normalize final score
            if valid_weights_sum > 0:
                score = score / valid_weights_sum
            
            base_scores[material['material_id']] = score
            material['property_scores'] = property_scores
        
        return base_scores
    
    def _calculate_elo_ratings(
        self,
        materials: List[Dict[str, Any]],
        base_scores: Dict[str, float],
        k_factor: float = 32,
        initial_elo: int = 1500
    ) -> List[Dict[str, Any]]:
        """
        Calculate ELO ratings through round-robin tournament simulation.
        
        Materials compete pairwise, with winners determined by base scores.
        Higher base score = higher probability of winning.
        
        Args:
            materials: List of material dictionaries
            base_scores: Dictionary mapping material_id to base score
            k_factor: ELO K-factor (sensitivity to each match)
            initial_elo: Starting ELO rating for all materials
        
        Returns:
            List of materials sorted by ELO rating (descending)
        """
        if len(materials) < 2:
            for mat in materials:
                mat['elo'] = initial_elo
            return materials
        
        # Initialize ELO ratings
        elo_ratings = {mat['material_id']: float(initial_elo) for mat in materials}
        
        # Run round-robin tournament (each material faces each other)
        n_materials = len(materials)
        for i in range(n_materials):
            for j in range(i + 1, n_materials):
                mat_a = materials[i]
                mat_b = materials[j]
                
                id_a = mat_a['material_id']
                id_b = mat_b['material_id']
                
                # Get base scores
                score_a = base_scores.get(id_a, 0.5)
                score_b = base_scores.get(id_b, 0.5)
                
                # Calculate expected scores (ELO formula)
                expected_a = 1 / (1 + 10 ** ((elo_ratings[id_b] - elo_ratings[id_a]) / 400))
                expected_b = 1 / (1 + 10 ** ((elo_ratings[id_a] - elo_ratings[id_b]) / 400))
                
                # Determine actual outcome (based on base scores)
                if score_a > score_b:
                    actual_a, actual_b = 1.0, 0.0
                elif score_a < score_b:
                    actual_a, actual_b = 0.0, 1.0
                else:
                    actual_a, actual_b = 0.5, 0.5  # Draw
                
                # Update ELO ratings
                elo_ratings[id_a] += k_factor * (actual_a - expected_a)
                elo_ratings[id_b] += k_factor * (actual_b - expected_b)
        
        # Assign ELO ratings to materials
        for material in materials:
            material['elo'] = round(elo_ratings[material['material_id']], 1)
        
        # Sort by ELO (descending)
        materials.sort(key=lambda x: x['elo'], reverse=True)
        
        return materials
    
    def _score_and_rank(
        self, 
        materials: List[Dict[str, Any]], 
        weights: Dict[str, float],
        fields: List[str],
        max_elo_materials: int = 500
    ) -> List[Dict[str, Any]]:
        """
        Score materials using ELO rating system based on weighted properties.
        
        Materials compete in a round-robin tournament where match outcomes
        are determined by weighted property scores.
        
        OPTIMIZATION: If more than max_elo_materials, pre-filter using base scores
        before running expensive ELO tournament.
        
        Args:
            materials: List of material dictionaries
            weights: Dictionary mapping property names to weights
            fields: List of all fields (for completeness)
            max_elo_materials: Maximum materials to run through ELO (default 500)
        
        Returns:
            Sorted list of materials with ELO ratings
        """
        if not materials or not weights:
            return materials
        
        # Calculate base scores for comparisons
        base_scores = self._calculate_base_scores(materials, weights)
        
        # OPTIMIZATION: If too many materials, pre-filter to top candidates
        if len(materials) > max_elo_materials:
            print(f"⚡ Pre-filtering from {len(materials)} to top {max_elo_materials} materials by base score...")
            # Sort by base score and take top N
            materials_with_scores = [(mat, base_scores.get(mat['material_id'], 0.5)) for mat in materials]
            materials_with_scores.sort(key=lambda x: x[1], reverse=True)
            materials = [mat for mat, _ in materials_with_scores[:max_elo_materials]]
            base_scores = {mat['material_id']: base_scores[mat['material_id']] for mat in materials}
        
        # Run ELO tournament
        print(f"🏆 Running ELO tournament with {len(materials)} materials...")
        ranked_materials = self._calculate_elo_ratings(materials, base_scores)
        
        return ranked_materials
    
    def format_for_frontend(
        self, 
        materials: List[Dict[str, Any]], 
        battle_stats_mapping: Optional[Dict[str, str]] = None
    ) -> List[Dict[str, Any]]:
        """
        Format materials for frontend display with battle stats.
        
        Args:
            materials: Ranked materials with ELO ratings
            battle_stats_mapping: Optional mapping from properties to battle stat names
                e.g., {'bulk_modulus': 'Strength', 'shear_modulus': 'Endurance'}
        
        Returns:
            List of materials formatted for frontend
        """
        if battle_stats_mapping is None:
            battle_stats_mapping = {
                'bulk_modulus': 'Strength',
                'shear_modulus': 'Endurance',
                'band_gap': 'Intelligence',
                'density': 'Weight',
                'energy_above_hull': 'Stability'
            }
        
        formatted = []
        for material in materials:
            formatted_mat = {
                'material_id': material.get('material_id'),
                'formula_pretty': material.get('formula_pretty'),
                'elo': material.get('elo', 1500)
            }
            
            # Add battle stats
            property_scores = material.get('property_scores', {})
            for prop, battle_name in battle_stats_mapping.items():
                if prop in property_scores:
                    formatted_mat[battle_name] = round(property_scores[prop] * 100, 2)
                elif prop in material:
                    # Include raw value if not scored
                    formatted_mat[f'{battle_name}_raw'] = material[prop]
            
            # Add any other fields from original material
            for key, value in material.items():
                if key not in ['material_id', 'formula_pretty', 'score', 'property_scores']:
                    formatted_mat[key] = value
            
            formatted.append(formatted_mat)
        
        return formatted


def main_example():
    """Example usage of MaterialArena."""
    
    # Example configuration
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
        "limit": 16
    }
    
    # Initialize arena
    api_key = "DDiaSo4m2HXgnCfsmh3E2gNMK0UHCZPl"
    arena = MaterialArena(api_key)
    
    # Query and rank materials
    print("Querying Materials Project API...")
    ranked_materials = arena.query_and_rank(config)
    
    print(f"\nFound {len(ranked_materials)} materials")
    print("\nTop 5 Materials (Ranked by ELO):")
    print("-" * 80)
    
    for i, material in enumerate(ranked_materials[:5], 1):
        print(f"\n{i}. {material['formula_pretty']} ({material['material_id']})")
        print(f"   ELO Rating: {material['elo']}")
        print(f"   Bulk Modulus: {material.get('bulk_modulus', 'N/A')}")
        print(f"   Shear Modulus: {material.get('shear_modulus', 'N/A')}")
        print(f"   Energy Above Hull: {material.get('energy_above_hull', 'N/A')}")
        print(f"   Density: {material.get('density', 'N/A')}")
    
    # Format for frontend
    print("\n" + "="*80)
    print("Frontend-formatted output:")
    print("="*80)
    formatted = arena.format_for_frontend(ranked_materials[:5])
    print(json.dumps(formatted, indent=2))


if __name__ == "__main__":
    main_example()
