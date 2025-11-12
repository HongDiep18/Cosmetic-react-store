# FastAPI Chat endpoint (example)

This folder contains a small example FastAPI app `fastapi_chat.py` implementing `POST /api/chat`.

## Quick start

1. Create a Python virtualenv and install dependencies:

```powershell
python -m venv .venv; .\.venv\Scripts\Activate.ps1
pip install fastapi uvicorn motor openai
```

2. Set environment variables (example):

```powershell
$env:MONGO_URI = 'mongodb://localhost:27017'
$env:MONGO_DB = 'cosmetics'
# Optional if you have an OpenAI key
$env:OPENAI_API_KEY = 'sk-...'
# Optional: set the collection name if different
$env:CHAT_COLLECTION = 'kb_documents'
```

3. Run the server:

```powershell
uvicorn backend_examples.fastapi_chat:app --reload --port 8000
```

4. Example request:

```powershell
curl -X POST http://localhost:8000/api/chat -H "Content-Type: application/json" -d '{"message":"Mỹ phẩm dưỡng ẩm tốt cho da khô", "topK":3}'
```

## Notes and tips

- Make sure your MongoDB collection contains fields like `title` and `content` with textual content.
- For best results create a text index on fields you search, e.g. in Mongo shell:

```js
db.kb_documents.createIndex({ title: 'text', content: 'text' });
```

- If you set `OPENAI_API_KEY`, the example will attempt to call OpenAI ChatCompletion to generate a fluent answer using retrieved documents; otherwise it returns concatenated snippets as a conservative reply.

- This is an example server. For production, add authentication, rate-limiting, input sanitization, and strict token limits when invoking LLMs.
