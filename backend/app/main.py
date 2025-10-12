from fastapi import FastAPI
from pydantic import BaseModel
from typing import Dict, Any
from .mapping import build_mapping_output
from .mapping_llm import llm_health

app = FastAPI(title="Materials Mapping API", version="1.0.0")

class MappingRequest(BaseModel):
    user_text: str

class MappingResponse(BaseModel):
    use_case: str
    mp_filters: Dict[str, Any]
    fields: list[str]
    weights: Dict[str, float]
    limit: int

class HealthResponse(BaseModel):
    ok: bool

@app.post("/api/mapping", response_model=MappingResponse)
async def create_mapping(request: MappingRequest) -> MappingResponse:
    """Generate materials mapping from user text."""
    result = build_mapping_output(request.user_text)
    return MappingResponse(**result)

@app.get("/api/llm/health", response_model=HealthResponse)
async def get_llm_health() -> HealthResponse:
    """Check LLM provider health."""
    return HealthResponse(ok=llm_health())

@app.get("/")
async def root():
    """Root endpoint."""
    return {"message": "Materials Mapping API", "version": "1.0.0"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
