"""
rag_service.py
High-level service orchestrating knowledge loading, vector indexing, and query execution.
"""

from typing import Dict, Any, List
from .document_loader import WaterDocumentLoader
from .vector_store_service import VectorStoreService
from ..models.rag_chain import WaterRAGChain
from ..config import RAGConfig


class WaterRAGService:
    def __init__(self, data_dir: str = None, docs_dir: str = None, model_name: str = None):
        self.data_dir = data_dir or RAGConfig.DATA_DIR
        self.docs_dir = docs_dir or RAGConfig.DOCS_DIR
        self.loader = WaterDocumentLoader(data_dir=self.data_dir, docs_dir=self.docs_dir)
        self.vector_service = VectorStoreService()
        self.chain = WaterRAGChain(model_name=model_name)
        self._is_initialized = False
        self._total_docs = 0

    def initialize(self, force_reload: bool = False) -> int:
        """Loads all documents and indexes them in the vector store"""
        if self._is_initialized and not force_reload:
            return self._total_docs

        print("=" * 65)
        print("      INITIALIZING PWA WATER IOT RAG KNOWLEDGE BASE (TIER 4)")
        print("=" * 65)
        print(f"[RAG Service] Loading SOP documents from: {self.docs_dir}")
        print(f"[RAG Service] Loading telemetry & ML outputs from: {self.data_dir}")

        docs = self.loader.load_all()
        print(f"[RAG Service] Loaded {len(docs)} total knowledge chunks & telemetry records.")

        indexed_count = self.vector_service.index_documents(docs)
        self._total_docs = indexed_count
        self._is_initialized = True

        print(f"[RAG Service] Ready for query processing with LLM: {self.chain.model_name}")
        print("=" * 65)
        return self._total_docs

    def query(self, question: str, top_k: int = None) -> Dict[str, Any]:
        """Queries the RAG system and returns answer with grounded citations"""
        if not self._is_initialized:
            self.initialize()

        k = top_k or RAGConfig.TOP_K
        retrieved_docs = self.vector_service.retrieve(query=question, k=k)

        answer = self.chain.invoke(question=question, documents=retrieved_docs)

        sources = []
        for doc in retrieved_docs:
            sources.append({
                "title": doc.metadata.get("title", "N/A"),
                "category": doc.metadata.get("category", "General"),
                "source": doc.metadata.get("source", "N/A"),
                "snippet": doc.page_content[:200].replace("\n", " ").strip() + "..."
            })

        return {
            "question": question,
            "answer": answer,
            "sources": sources,
            "model": self.chain.model_name,
            "docs_retrieved": len(retrieved_docs)
        }

    def status(self) -> Dict[str, Any]:
        """Returns the current status of the RAG system"""
        return {
            "is_initialized": self._is_initialized,
            "total_documents": self._total_docs,
            "model_name": self.chain.model_name,
            "embedding_model": self.vector_service.embedding_model_name,
            "api_key_configured": bool(RAGConfig.API_KEY),
            "data_dir": self.data_dir,
            "docs_dir": self.docs_dir
        }
