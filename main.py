from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from app.config import FRONTEND_URL
from app.services.rag import ingest_documents, retrieve, build_answer, get_collection

app = FastAPI(
    title="FinBase Customer Support Assistant",
    description="Grounded financial customer support using Retrieval-Augmented Generation.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[FRONTEND_URL, "http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class ChatRequest(BaseModel):
    question: str = Field(min_length=2, max_length=1000)
    conversation_id: str | None = None

@app.get("/")
def home():
    return {"message": "FinBase API is running", "docs": "/docs"}

@app.get("/api/health")
def health():
    try:
        count = get_collection().count()
    except Exception:
        count = 0
    return {"status": "ok", "indexed_chunks": count}

@app.post("/api/ingest")
def ingest():
    try:
        return {"status": "success", **ingest_documents()}
    except FileNotFoundError as exc:
        raise HTTPException(status_code=400, detail=str(exc))
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Document ingestion failed: {exc}")

@app.post("/api/chat")
def chat(payload: ChatRequest):
    question = payload.question.strip()
    if not question:
        raise HTTPException(status_code=422, detail="Question cannot be empty.")
    try:
        matches = retrieve(question)
        answer, grounded = build_answer(question, matches)
        # Citations are created from actual retrieved metadata, never from model text.
        sources = []
        seen = set()
        for item in matches:
            key = (item["source"], item["page"], item["section"])
            if key not in seen:
                seen.add(key)
                sources.append({
                    "document": item["source"],
                    "page": item["page"],
                    "section": item["section"],
                    "category": item["category"],
                    "distance": round(item["distance"], 4),
                })
        return {
            "answer": answer,
            "sources": sources,
            "grounded": grounded,
            "conversation_id": payload.conversation_id,
        }
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Unable to answer question: {exc}")
