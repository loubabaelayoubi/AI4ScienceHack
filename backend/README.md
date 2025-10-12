# Backend - Materials Mapping

## Running the Application

### Command Line Interface
Run from repo root:
```bash
python -m backend.app.mapping
```

### FastAPI Server
Start the API server:
```bash
python -m uvicorn backend.app.main:app --host 0.0.0.0 --port 8000 --reload
```

Then test the endpoints:
- `GET /` - Root endpoint
- `GET /api/llm/health` - Check LLM provider health
- `POST /api/mapping` - Generate materials mapping

Example API call:
```bash
curl -X POST "http://localhost:8000/api/mapping" \
  -H "Content-Type: application/json" \
  -d '{"user_text": "Transparent, scratch-resistant camera lens"}'
```

Make sure your Cursor/VS Code Python interpreter is the repo venv (bottom-right status bar).

## Configuration

Copy `.env.example` to `.env` and configure your LLM provider:

```bash
cp .env.example .env
```

### Supported LLM Providers

1. **Ollama** (default)
2. **OpenRouter** 
3. **Together**

See `.env.example` for configuration options.

## STRICT MAPPING

- No invented fields. If unsure, omit.
- No nulls outside ranges; booleans must be true/false; elements/exclude_elements null or concrete list.
- All numeric bounds are inside mp_filters.numeric as [min,max] using null only for open bound.
- The normalizer moves stray ranges into mp_filters.numeric and drops invalid entries.
