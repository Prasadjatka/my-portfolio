# Yaksha AI — Python Backend

Python FastAPI backend for **Yaksha AI**, a strictly grounded textbook & document Q&A assistant integrated into `my-portfolio`.

## Free Open-Source LLM Setup (Ollama)
Yaksha AI uses **Ollama** (`llama3.2`) via the official `openai` Python SDK (`http://localhost:11434/v1`) — 100% free, open-source, and requires no API key.

1. Download and install Ollama from https://ollama.com/download
2. Pull the free open-source model:
   ```bash
   ollama pull llama3.2
   ```
3. Ensure Ollama is running (`ollama serve` — on Windows the Ollama tray app starts this automatically).

## Run Python Backend Locally

```bash
cd yaksha-ai-backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

## Run Tests
```bash
pytest
```
