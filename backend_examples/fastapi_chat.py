"""
Example FastAPI chat endpoint that retrieves context from MongoDB and returns a reply.

Usage:
  - Set environment variables: MONGO_URI, MONGO_DB (optional), OPENAI_API_KEY (optional)
  - Run: uvicorn backend_examples.fastapi_chat:app --host 0.0.0.0 --port 8000

Endpoint:
  POST /api/chat
  Body: { message: str, history?: [{role,content}], topK?: int }

Behavior:
  - Finds topK matching documents from MongoDB (uses $text if available, else simple keyword match)
  - If OPENAI_API_KEY is set, sends a ChatCompletion request (gpt-3.5-turbo) with retrieved context
  - Else, returns a simple retrieval-based answer (concatenated snippets)
  - Returns JSON { reply, contextUsed: bool, matches: [...] }

This file is intended as a drop-in example. Adapt collection name/fields and indexes to your DB.
"""

from typing import List, Optional, Any, Dict
import os
import re
import logging

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from motor.motor_asyncio import AsyncIOMotorClient

try:
    from openai import OpenAI
except Exception:
    OpenAI = None

logger = logging.getLogger("fastapi_chat")
logging.basicConfig(level=logging.INFO)

MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017")
MONGO_DB = os.getenv("MONGO_DB", "cosmetics")
OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")

client = AsyncIOMotorClient(MONGO_URI)
db = client[MONGO_DB]

# The collection where product/help/doc data lives. Adjust name to your schema.
COLL_NAME = os.getenv("CHAT_COLLECTION", "kb_documents")

app = FastAPI()


class ChatMessage(BaseModel):
    role: str
    content: str


class ChatRequest(BaseModel):
    message: str
    history: Optional[List[ChatMessage]] = []
    topK: Optional[int] = 5


async def find_top_k_documents(query: str, top_k: int = 5) -> List[Dict[str, Any]]:
    """Attempt to retrieve relevant docs from MongoDB.

    Strategy:
      1) Try text search ($text) if an index exists.
      2) Fall back to a simple keyword regex search on 'content' and 'title' fields.
    """
    coll = db[COLL_NAME]

    # Try text search
    try:
        # This will fail if there is no text index; that's fine -> fallback
        cursor = (
            coll.find(
                {"$text": {"$search": query}},
                {"score": {"$meta": "textScore"}, "title": 1, "content": 1, "_id": 1},
            )
            .sort([("score", {"$meta": "textScore"})])
            .limit(top_k)
        )
        docs = await cursor.to_list(length=top_k)
        if docs:
            return docs
    except Exception as e:
        logger.debug("Text search failed or no text index: %s", e)

    # Fallback: simple keyword matching
    # Build regex from query words (escape special chars)
    words = [re.escape(w) for w in re.findall(r"\w+", query) if len(w) > 2]
    if not words:
        return []
    pattern = "|".join(words)
    regex = {"$regex": pattern, "$options": "i"}
    cursor = coll.find(
        {"$or": [{"content": regex}, {"title": regex}]},
        {"title": 1, "content": 1, "_id": 1},
    ).limit(top_k)
    docs = await cursor.to_list(length=top_k)
    return docs


def build_prompt_with_context(message: str, docs: List[Dict[str, Any]]) -> str:
    """Build a system/user prompt that includes top docs as context.
    Keep the context concise to avoid hitting model token limits.
    """
    context_parts = []
    for d in docs:
        title = d.get("title") or ""
        content = d.get("content") or ""
        snippet = content
        if len(snippet) > 800:
            snippet = snippet[:800] + "..."
        context_parts.append(f"Title: {title}\n{snippet}")

    context_text = "\n---\n".join(context_parts)

    prompt = (
        "You are a helpful assistant specialized on cosmetics products. "
        "Use the provided context documents to answer the user's question. "
        "If the answer cannot be found in the context, be honest and offer to look up more details.\n\n"
        "CONTEXT:\n" + context_text + "\n\n"
        "QUESTION:\n" + message
    )
    return prompt


@app.post("/api/chat")
async def chat_endpoint(req: ChatRequest):
    if not req.message or not req.message.strip():
        raise HTTPException(status_code=400, detail="message is required")

    try:
        docs = await find_top_k_documents(req.message, req.topK or 5)
        context_used = len(docs) > 0

        # If OpenAI available and key present, call ChatCompletion
        if OPENAI_API_KEY and OpenAI is not None:
            try:
                client = OpenAI(api_key=OPENAI_API_KEY)
                prompt = build_prompt_with_context(req.message, docs)
                messages = [
                    {
                        "role": "system",
                        "content": "You are a helpful assistant specialized in cosmetics.",
                    },
                    {"role": "user", "content": prompt},
                ]
                # include recent history if any (keep short)
                if req.history:
                    for h in req.history[-3:]:
                        messages.append({"role": h.role, "content": h.content})

                resp = client.chat.completions.create(
                    model="gpt-3.5-turbo", messages=messages, max_tokens=512
                )
                # Depending on OpenAI library, adapt to response shape
                reply = (
                    resp.choices[0].message.content
                    if resp and resp.choices
                    else str(resp)
                )
                return {"reply": reply, "contextUsed": context_used, "matches": docs}
            except Exception as e:
                logger.exception(
                    "OpenAI request failed, falling back to retrieval-only: %s", e
                )

        # Fallback retrieval-only answer: concatenate snippets and answer conservatively
        if context_used:
            parts = []
            for d in docs:
                t = d.get("title") or ""
                c = (d.get("content") or "").strip()
                if len(c) > 400:
                    c = c[:400] + "..."
                parts.append(f"{t}: {c}")
            reply = (
                "Mình tìm thấy một vài nội dung liên quan dưới đây, hi vọng giúp ích:\n\n"
                + "\n\n".join(parts)
            )
        else:
            # No context found -> generic helpful reply
            reply = (
                "Mình chưa tìm thấy thông tin tương tự trong cơ sở dữ liệu. "
                "Bạn có thể thử hỏi cụ thể hơn (ví dụ: tên sản phẩm, mã sản phẩm, hay vấn đề bạn gặp phải)."
            )

        return {"reply": reply, "contextUsed": context_used, "matches": docs}
    except Exception:
        logger.exception("Unhandled error in /api/chat")
        # Return 500 with a safe error message
        raise HTTPException(
            status_code=500,
            detail="Internal server error while processing chat request",
        )
