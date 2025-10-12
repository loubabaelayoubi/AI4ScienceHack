"""
Integrated FastAPI for Materials Battle Arena
Single endpoint: prompt → LLM → materials ranking
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import Dict, List, Any
import uvicorn

from integrated_arena import IntegratedMaterialsArena
from src.web_enhancer import MaterialWebEnhancer

# Initialize FastAPI app
app = FastAPI(
    title="Integrated Materials Battle Arena API",
    description="Complete pipeline: Natural language prompt → LLM → Materials Project → Ranked materials",
    version="2.0.0"
)

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize integrated arena
arena = IntegratedMaterialsArena()

# Initialize web enhancer (optional - requires PERPLEXITY_API_KEY)
try:
    web_enhancer = MaterialWebEnhancer()
    PERPLEXITY_ENABLED = True
except:
    web_enhancer = None
    PERPLEXITY_ENABLED = False


class PromptRequest(BaseModel):
    """Request model for prompt-based search."""
    user_prompt: str = Field(..., description="Natural language description of material needs", alias="prompt")
    limit: int = Field(default=10, ge=1, le=50, description="Number of top materials to return")
    
    class Config:
        populate_by_name = True
        json_schema_extra = {
            "example": {
                "user_prompt": "Find a transparent, conductive material suitable for smartphone touchscreens",
                "limit": 10
            }
        }


@app.get("/")
async def root():
    """Root endpoint with API information."""
    return {
        "message": "Integrated Materials Battle Arena API",
        "version": "2.0.0",
        "description": "Natural language prompt → LLM mapping → Materials ranking",
        "endpoints": {
            "/search": "POST - Search materials from natural language prompt",
            "/search/formatted": "POST - Search with battle stats format",
            "/health": "GET - Health check",
            "/docs": "API documentation"
        }
    }


@app.post("/search")
async def search_materials(request: PromptRequest):
    """
    Search for materials using natural language prompt.
    
    Complete pipeline:
    1. LLM converts prompt to JSON config
    2. Query Materials Project API
    3. Rank materials using ELO system
    
    Returns raw materials with all properties and ELO ratings.
    """
    try:
        result = arena.search_materials(request.user_prompt, request.limit)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error processing request: {str(e)}")


@app.post("/search/formatted")
async def search_materials_formatted(request: PromptRequest):
    """
    Search for materials with frontend-formatted output.
    
    Complete pipeline with battle stats formatting:
    1. LLM converts prompt to JSON config
    2. Query Materials Project API
    3. Rank materials using ELO system
    4. Format with battle stats (0-100 scale)
    
    Returns materials formatted for frontend display.
    """
    try:
        result = arena.search_and_format(request.user_prompt, request.limit)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error processing request: {str(e)}")


@app.get("/health")
async def health_check():
    """Health check endpoint."""
    return {
        "status": "healthy",
        "service": "Integrated Materials Battle Arena API",
        "components": {
            "llm_mapping": "operational",
            "materials_arena": "operational",
            "perplexity": "enabled" if PERPLEXITY_ENABLED else "disabled"
        }
    }


class PerplexityRequest(BaseModel):
    """Request for Perplexity search on a specific material."""
    formula: str = Field(..., description="Chemical formula of the material")
    material_id: str = Field(..., description="Materials Project ID")
    use_case: str = Field(default="general", description="Use case context for search")


@app.post("/perplexity/search")
async def search_material_info(request: PerplexityRequest):
    """
    Search for real-world information about a specific material using Perplexity AI.
    
    Returns web sources, applications, and research information.
    """
    if not PERPLEXITY_ENABLED:
        raise HTTPException(
            status_code=503, 
            detail="Perplexity AI is not configured. Set PERPLEXITY_API_KEY environment variable."
        )
    
    try:
        web_info = web_enhancer._search_material(
            request.formula,
            request.material_id,
            request.use_case,
            max_results=5
        )
        return {
            "formula": request.formula,
            "material_id": request.material_id,
            "web_info": web_info
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error searching Perplexity: {str(e)}")


if __name__ == "__main__":
    print("="*80)
    print("🚀 Starting Integrated Materials Battle Arena API")
    print("="*80)
    print("\n📋 Features:")
    print("  ✅ Natural language prompt input")
    print("  ✅ LLM-powered JSON generation")
    print("  ✅ Materials Project API integration")
    print("  ✅ ELO-based ranking system")
    print("  ✅ Battle stats formatting")
    print("\n🌐 Endpoints:")
    print("  📍 POST /search - Raw materials with ELO ratings")
    print("  📍 POST /search/formatted - Battle stats format")
    print("  📍 GET /health - Health check")
    print("\n📚 Documentation: http://localhost:8000/docs")
    print("="*80 + "\n")
    
    uvicorn.run(app, host="0.0.0.0", port=8000)

