# Yaksha AI — Python Backend

Python FastAPI backend for **Yaksha AI**, a strictly grounded textbook & document Q&A assistant integrated into `my-portfolio`.

## How It Works
1. **Upload or Paste**: Accepts textbooks/files (`.pdf`, `.docx`, `.txt`, `.md`, `.csv`) or pasted raw text.
2. **Chunk & Search**: Slices text into overlapping passages with page hints and ranks relevant chunks using a pure-Python BM25 + bigram/phrase retriever.
3. **Free OpenAI-Compatible LLM Grounding**: Uses the official `openai` Python SDK (`OpenAI(base_url=..., api_key=...)`) with free-tier OpenAI-compatible providers:
   - **Groq** (`llama-3.3-70b-versatile`) — free API key
   - **OpenRouter** (`meta-llama/llama-3.3-70b-instruct:free`) — free models
   - **Google Gemini** (`gemini-2.5-flash`) — free AI Studio tier
   - **Hugging Face Router** (`meta-llama/Llama-3.1-8B-Instruct`) — free credits
   - **Ollama** (`llama3.2`) — 100% free local execution with no API key
4. **Honest Validation & Not-Found Replies**: Invalid or gibberish questions are rejected cleanly, and if an answer is not present in the uploaded text, Yaksha AI replies honestly that it was **not found**.

## Setup & Run Locally

```bash
cd yaksha-ai-backend
python -m venv .venv
# Windows:
.venv\Scripts\activate
# macOS/Linux:
# source .venv/bin/activate

pip install -r requirements.txt
copy .env.example .env   # then add your free GROQ_API_KEY / LLM_API_KEY, or set LLM_PROVIDER=ollama
uvicorn main:app --reload --port 8000
```

## Run Tests

```bash
pytest
```

## API Endpoints
- `GET /api/health` — Health check and default LLM status
- `GET /api/providers` — List supported free OpenAI-compatible LLM providers
- `POST /api/documents/upload` — Upload `.pdf`, `.docx`, `.txt`, `.md`, `.csv`
- `POST /api/documents/text` — Index pasted raw text
- `POST /api/ask` — Ask a question grounded strictly in the indexed document
