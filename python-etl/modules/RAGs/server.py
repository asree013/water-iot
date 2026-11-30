"""
server.py - FastAPI HTTP Server for Water IoT RAG AI Copilot (Tier 4)
Exposes REST endpoints for querying, status check, and re-indexing.

Run standalone:
  python -m uvicorn modules.RAGs.server:app --host 0.0.0.0 --port 8085 --reload
Or:
  python modules/RAGs/server.py
"""

import sys
import os
from contextlib import asynccontextmanager
from typing import Optional, List, Dict, Any

# Ensure project root is in sys.path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")))

from fastapi import FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
import uvicorn

from modules.RAGs.services.rag_service import WaterRAGService
from modules.RAGs.config import RAGConfig

# Singleton service instance
rag_service = WaterRAGService()


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: Initialize RAG knowledge base & vector store
    print("[RAG Server] Starting Water IoT AI Copilot Service...")
    try:
        rag_service.initialize()
        print(f"[RAG Server] Knowledge Base initialized with {rag_service._total_docs} documents.")
    except Exception as e:
        print(f"[RAG Server Warning] Initialization encountered an issue: {e}")
    yield
    # Shutdown
    print("[RAG Server] Shutting down Water IoT AI Copilot Service.")


app = FastAPI(
    title="Water IoT RAG AI Copilot API",
    version="1.0.0",
    description="Tier 4 RAG API for Provincial Waterworks Authority (กปภ.) Smart Operations Center",
    lifespan=lifespan
)

# Enable CORS for frontend and Go API gateway
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Request & Response Schemas
class RAGQueryRequest(BaseModel):
    question: str = Field(..., min_length=2, description="คำถามของผู้ใช้งานภาษาไทยหรืออังกฤษ", example="ปั๊มน้ำตัวไหนมีความเสี่ยงสูงสุด")
    top_k: Optional[int] = Field(default=4, ge=1, le=10, description="จำนวนเอกสารที่ต้องการดึงมาอ้างอิง")


class SourceDocument(BaseModel):
    title: str
    category: str
    source: str
    snippet: str


class RAGQueryResponse(BaseModel):
    status: int = 200
    message: str = "Query processed successfully"
    question: str
    answer: str
    sources: List[SourceDocument]
    model: str
    docs_retrieved: int


# API Routes
@app.get("/health", tags=["Health"])
async def health_check():
    return {
        "status": "ok",
        "service": "Water IoT RAG Copilot API",
        "initialized": rag_service._is_initialized,
        "total_documents": rag_service._total_docs
    }


@app.get("/api/v1/rag/status", tags=["RAG"])
async def get_rag_status():
    """Returns the current status of the RAG system and vector index"""
    return {
        "status": 200,
        "data": rag_service.status()
    }


@app.post("/api/v1/rag/query", response_model=RAGQueryResponse, tags=["RAG"])
async def query_rag(request: RAGQueryRequest):
    """
    Query the RAG AI Copilot:
    Grounds response using PWA SOPs and live SCADA/ML telemetry.
    """
    try:
        result = rag_service.query(question=request.question, top_k=request.top_k)
        return RAGQueryResponse(
            status=200,
            message="Query processed successfully",
            question=result["question"],
            answer=result["answer"],
            sources=[
                SourceDocument(
                    title=s["title"],
                    category=s["category"],
                    source=s["source"],
                    snippet=s["snippet"]
                )
                for s in result.get("sources", [])
            ],
            model=result.get("model", RAGConfig.MODEL_NAME),
            docs_retrieved=result.get("docs_retrieved", 0)
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to process RAG query: {str(e)}"
        )


@app.post("/api/v1/rag/reload", tags=["RAG"])
async def reload_knowledge_base():
    """Forces reloading of all SOP documents and real-time telemetry into the vector index"""
    try:
        count = rag_service.initialize(force_reload=True)
        return {
            "status": 200,
            "message": "Knowledge base reloaded and re-indexed successfully",
            "total_documents": count
        }
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to reload knowledge base: {str(e)}"
        )


if __name__ == "__main__":
    port = int(os.getenv("RAG_PORT", "8085"))
    host = os.getenv("RAG_HOST", "0.0.0.0")
    print(f"Starting Water IoT RAG Server on http://{host}:{port}")
    uvicorn.run("modules.RAGs.server:app", host=host, port=port, reload=False)
