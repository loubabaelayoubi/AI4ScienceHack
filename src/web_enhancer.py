"""
Web Enhancement Module using Perplexity Search API
Enhances material search results with real-world information from the web.
"""

import os
from typing import List, Dict, Any, Optional
from perplexity import Perplexity


class MaterialWebEnhancer:
    """
    Enhances material results with web search information using Perplexity API.
    """
    
    def __init__(self, api_key: Optional[str] = None):
        """
        Initialize web enhancer with Perplexity API.
        
        Args:
            api_key: Perplexity API key (if None, uses PERPLEXITY_API_KEY env var)
        """
        self.api_key = api_key or os.getenv("PERPLEXITY_API_KEY")
        if not self.api_key:
            raise ValueError(
                "Perplexity API key required. Set PERPLEXITY_API_KEY environment "
                "variable or pass api_key parameter."
            )
        self.client = Perplexity(api_key=self.api_key)
    
    def enhance_materials(
        self,
        materials: List[Dict[str, Any]],
        use_case: str = "general",
        max_results_per_material: int = 3
    ) -> List[Dict[str, Any]]:
        """
        Enhance material results with web search information.
        
        Args:
            materials: List of materials from Materials Project
            use_case: Use case context for searches
            max_results_per_material: Max web results per material
        
        Returns:
            Materials enhanced with web_info field
        """
        enhanced = []
        
        for material in materials[:5]:  # Limit to top 5 to avoid rate limits
            formula = material.get('formula_pretty', 'Unknown')
            material_id = material.get('material_id', 'Unknown')
            
            try:
                # Search for real-world information
                web_info = self._search_material(
                    formula,
                    material_id,
                    use_case,
                    max_results_per_material
                )
                
                # Add web info to material
                material['web_info'] = web_info
                
            except Exception as e:
                print(f"Warning: Could not enhance {formula}: {e}")
                material['web_info'] = {
                    'error': str(e),
                    'results': []
                }
            
            enhanced.append(material)
        
        # Add remaining materials without web info
        enhanced.extend(materials[5:])
        
        return enhanced
    
    def _search_material(
        self,
        formula: str,
        material_id: str,
        use_case: str,
        max_results: int
    ) -> Dict[str, Any]:
        """
        Search for specific material information using Perplexity.
        
        Args:
            formula: Chemical formula (e.g., "SiO2")
            material_id: Materials Project ID
            use_case: Application context
            max_results: Maximum results to return
        
        Returns:
            Dictionary with search results and summary
        """
        # Construct search query
        query = self._build_query(formula, use_case)
        
        try:
            # Execute search with Perplexity
            search = self.client.search.create(
                query=query,
                max_results=max_results,
                max_tokens_per_page=1024
            )
            
            # Extract results
            results = []
            for result in search.results:
                results.append({
                    'title': result.title,
                    'url': result.url,
                    'snippet': result.snippet if hasattr(result, 'snippet') else '',
                    'date': result.date if hasattr(result, 'date') else None
                })
            
            return {
                'query': query,
                'results_count': len(results),
                'results': results
            }
            
        except Exception as e:
            return {
                'query': query,
                'error': str(e),
                'results': []
            }
    
    def _build_query(self, formula: str, use_case: str) -> str:
        """
        Build optimized search query for material.
        
        Args:
            formula: Chemical formula
            use_case: Application context
        
        Returns:
            Optimized search query string
        """
        # Create context-aware query
        if use_case and use_case != "general":
            # Extract key words from use case
            use_case_clean = use_case.replace('_', ' ')
            query = f"{formula} material properties applications {use_case_clean}"
        else:
            query = f"{formula} material properties applications uses"
        
        return query
    
    def search_multi_materials(
        self,
        materials: List[Dict[str, Any]],
        use_case: str = "general"
    ) -> Dict[str, Any]:
        """
        Execute multi-query search for multiple materials at once.
        
        Args:
            materials: List of top materials (max 5)
            use_case: Application context
        
        Returns:
            Dictionary mapping material formulas to search results
        """
        # Take top 5 materials for multi-query
        top_materials = materials[:min(5, len(materials))]
        
        # Build queries for each material
        queries = []
        formulas = []
        for mat in top_materials:
            formula = mat.get('formula_pretty', 'Unknown')
            formulas.append(formula)
            queries.append(self._build_query(formula, use_case))
        
        try:
            # Execute multi-query search
            search = self.client.search.create(
                query=queries,
                max_results=3
            )
            
            # Map results back to materials
            results_map = {}
            for i, query_results in enumerate(search.results):
                formula = formulas[i]
                results = []
                for result in query_results:
                    results.append({
                        'title': result.title,
                        'url': result.url,
                        'snippet': result.snippet if hasattr(result, 'snippet') else ''
                    })
                results_map[formula] = results
            
            return results_map
            
        except Exception as e:
            print(f"Multi-query search failed: {e}")
            return {}
    
    def get_material_applications(
        self,
        formula: str,
        focus_domains: Optional[List[str]] = None
    ) -> List[Dict[str, Any]]:
        """
        Search for specific applications of a material from trusted sources.
        
        Args:
            formula: Chemical formula
            focus_domains: Optional list of trusted domains to search
        
        Returns:
            List of application information from trusted sources
        """
        query = f"{formula} material industrial applications commercial uses"
        
        # Default to scientific/technical sources
        if focus_domains is None:
            focus_domains = [
                "sciencedirect.com",
                "nature.com",
                "springer.com",
                "wiley.com",
                "rsc.org"
            ]
        
        try:
            search = self.client.search.create(
                query=query,
                search_domain_filter=focus_domains,
                max_results=5,
                max_tokens_per_page=1500
            )
            
            results = []
            for result in search.results:
                results.append({
                    'title': result.title,
                    'url': result.url,
                    'snippet': result.snippet if hasattr(result, 'snippet') else '',
                    'date': result.date if hasattr(result, 'date') else None
                })
            
            return results
            
        except Exception as e:
            print(f"Application search failed for {formula}: {e}")
            return []


def format_enhanced_results(materials: List[Dict[str, Any]]) -> str:
    """
    Format enhanced materials for display.
    
    Args:
        materials: Enhanced materials with web_info
    
    Returns:
        Formatted string for display
    """
    output = []
    
    for i, mat in enumerate(materials, 1):
        formula = mat.get('formula_pretty', 'Unknown')
        mat_id = mat.get('material_id', 'Unknown')
        elo = mat.get('elo', 1500)
        
        output.append(f"\n{'='*80}")
        output.append(f"{i}. {formula} ({mat_id}) - ELO: {elo}")
        output.append('='*80)
        
        # Add web info if available
        web_info = mat.get('web_info')
        if web_info and 'results' in web_info:
            results = web_info['results']
            if results:
                output.append(f"\n🌐 Web Information (Found {len(results)} sources):")
                for j, result in enumerate(results, 1):
                    output.append(f"\n  [{j}] {result['title']}")
                    output.append(f"      URL: {result['url']}")
                    if result.get('snippet'):
                        snippet = result['snippet'][:200] + '...' if len(result['snippet']) > 200 else result['snippet']
                        output.append(f"      {snippet}")
            else:
                output.append("\n🌐 No web information found")
        
        # Add material properties
        output.append(f"\n📊 Properties:")
        for key, value in mat.items():
            if key not in ['material_id', 'formula_pretty', 'elo', 'web_info', 'property_scores']:
                if value is not None:
                    output.append(f"  {key}: {value}")
    
    return '\n'.join(output)

