"""
FastAPI wrapper for Materials Battle Arena
Provides REST API endpoints for querying and ranking materials.
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import Dict, List, Any, Optional
import uvicorn

from .material_arena import MaterialArena


# Pydantic models for request/response validation
class MaterialQuery(BaseModel):
    """Request model for material queries."""
    use_case: str = Field(..., description="Use case identifier (e.g., 'pool_floor')")
    mp_filters: Dict[str, Any] = Field(..., description="Filters for Materials Project API")
    fields: List[str] = Field(..., description="Fields to retrieve from Materials Project")
    weights: Dict[str, float] = Field(..., description="Weights for scoring properties")
    limit: int = Field(default=10, description="Number of top materials to return")
    
    class Config:
        json_schema_extra = {
            "example": {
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
        }


class MaterialResponse(BaseModel):
    """Response model for material results."""
    materials: List[Dict[str, Any]]
    count: int
    use_case: str


# Initialize FastAPI app
app = FastAPI(
    title="Materials Battle Arena API",
    description="Query and rank materials from Materials Project API",
    version="1.0.0"
)

# Add CORS middleware for frontend access
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify allowed origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize MaterialArena with API key
# TODO: Move API key to environment variable in production
API_KEY = "DDiaSo4m2HXgnCfsmh3E2gNMK0UHCZPl"
arena = MaterialArena(API_KEY)


@app.get("/")
async def root():
    """Root endpoint with API information."""
    return {
        "message": "Materials Battle Arena API",
        "version": "1.0.0",
        "endpoints": {
            "/battle/topk": "POST - Query and rank materials",
            "/battle/formatted": "POST - Query and rank with battle stats",
            "/docs": "API documentation"
        }
    }


@app.post("/battle/topk", response_model=MaterialResponse)
async def battle_topk(query: MaterialQuery):
    """
    Query Materials Project and return top-k ranked materials.
    
    Args:
        query: MaterialQuery with filters, fields, weights, and limit
    
    Returns:
        MaterialResponse with ranked materials
    """
    try:
        # Convert Pydantic model to dict
        config = query.dict()
        
        # Query and rank materials
        ranked_materials = arena.query_and_rank(config)
        
        return MaterialResponse(
            materials=ranked_materials,
            count=len(ranked_materials),
            use_case=query.use_case
        )
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error querying materials: {str(e)}")


@app.post("/battle/formatted")
async def battle_formatted(query: MaterialQuery):
    """
    Query Materials Project and return top-k ranked materials formatted for frontend display.
    
    Args:
        query: MaterialQuery with filters, fields, weights, and limit
    
    Returns:
        Dictionary with formatted materials for battle arena display
    """
    try:
        # Convert Pydantic model to dict
        config = query.dict()
        
        # Query and rank materials
        ranked_materials = arena.query_and_rank(config)
        
        # Format for frontend
        formatted_materials = arena.format_for_frontend(ranked_materials)
        
        return {
            "use_case": query.use_case,
            "count": len(formatted_materials),
            "materials": formatted_materials
        }
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error querying materials: {str(e)}")


@app.get("/health")
async def health_check():
    """Health check endpoint."""
    return {"status": "healthy", "service": "Materials Battle Arena API"}


if __name__ == "__main__":
    # Run the API server
    print("Starting Materials Battle Arena API...")
    print("Documentation available at: http://localhost:8000/docs")
    uvicorn.run(app, host="0.0.0.0", port=8000)

