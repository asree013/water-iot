"""
vector_store_service.py
Manages document indexing, vector embedding with OpenAI, and similarity retrieval.
Includes resilient fallback matching in case of offline/network constraints.
"""

from typing import List, Tuple
from langchain_core.documents import Document
from langchain_core.vectorstores import InMemoryVectorStore
from langchain_openai import OpenAIEmbeddings
from ..config import RAGConfig


class VectorStoreService:
    def __init__(self, embedding_model: str = None):
        self.embedding_model_name = embedding_model or RAGConfig.EMBEDDING_MODEL
        self._embeddings = None
        self._vector_store: InMemoryVectorStore = None
        self._indexed_docs: List[Document] = []

    @property
    def embeddings(self) -> OpenAIEmbeddings:
        if self._embeddings is None:
            self._embeddings = OpenAIEmbeddings(
                model=self.embedding_model_name,
                openai_api_key=RAGConfig.API_KEY
            )
        return self._embeddings

    def index_documents(self, documents: List[Document]) -> int:
        """Indexes given documents into the in-memory vector store"""
        if not documents:
            return 0

        self._indexed_docs = documents

        try:
            # Standard LangChain embedding index
            self._vector_store = InMemoryVectorStore.from_documents(
                documents=documents,
                embedding=self.embeddings
            )
            print(f"[Vector Store] Successfully indexed {len(documents)} documents using {self.embedding_model_name}")
            return len(documents)
        except Exception as e:
            print(f"[Vector Store Warning] OpenAI embedding failed ({e}). Enabling lexical semantic fallback store.")
            self._vector_store = None
            return len(documents)

    def retrieve(self, query: str, k: int = 4) -> List[Document]:
        """Retrieves top-k relevant documents for the query"""
        if not self._indexed_docs:
            return []

        # If vector store is active with embeddings
        if self._vector_store is not None:
            try:
                results = self._vector_store.similarity_search(query, k=k)
                if results:
                    return results
            except Exception as e:
                print(f"[Vector Store Warning] similarity_search failed: {e}. Falling back to keyword search.")

        # Resilient Lexical Matching Fallback
        return self._lexical_fallback_search(query, k=k)

    def _lexical_fallback_search(self, query: str, k: int = 4) -> List[Document]:
        """Resilient lexical & semantic keyword matching fallback for offline/sandbox environments"""
        import re

        query_lower = query.lower()
        # Extract alphanumeric words and Thai character segments
        raw_terms = re.findall(r'[a-zA-Z0-9_\-]+|[\u0E00-\u0E7F]{2,}', query_lower)
        
        # Domain concept boosters
        pump_keywords = ["ปั๊ม", "สูบ", "pump", "pttf", "cavitation", "bearing", "vibration", "สั่น", "สุขภาพ", "เสี่ยง"]
        pipe_keywords = ["ท่อ", "รั่ว", "แตก", "burst", "leak", "mnf", "ocs", "แรงดันตก"]
        demand_keywords = ["พยากรณ์", "demand", "ใช้น้ำ", "peak", "off-peak", "tou", "ลบ.ม."]
        sop_keywords = ["เกณฑ์", "มาตรฐาน", "sop", "ข้อกำหนด", "ระเบียบ", "บาร์", "bar"]

        scored_docs: List[Tuple[float, Document]] = []
        for doc in self._indexed_docs:
            text_lower = doc.page_content.lower()
            title_lower = doc.metadata.get("title", "").lower()
            cat = doc.metadata.get("category", "")
            score = 0.0

            # Match extracted terms
            for term in raw_terms:
                if len(term) < 2:
                    continue
                cnt = text_lower.count(term)
                if cnt > 0:
                    score += cnt * (4.0 if term in title_lower else 1.0)

            # Intent-based category boosters
            if any(pk in query_lower for pk in pump_keywords):
                if cat in ["PUMP_HEALTH", "PUMP_SUMMARY"]:
                    score += 15.0
            if any(lk in query_lower for lk in pipe_keywords):
                if cat in ["PIPE_ALERT", "MNF_SUMMARY"]:
                    score += 15.0
            if any(dk in query_lower for dk in demand_keywords):
                if cat in ["DEMAND_FORECAST"]:
                    score += 15.0
            if any(sk in query_lower for sk in sop_keywords):
                if cat in ["SOP_STANDARD"]:
                    score += 10.0

            if score > 0:
                scored_docs.append((score, doc))

        scored_docs.sort(key=lambda x: x[0], reverse=True)
        return [doc for _, doc in scored_docs[:k]] or self._indexed_docs[:k]
