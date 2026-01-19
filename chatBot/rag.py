import faiss
import numpy as np
from sentence_transformers import SentenceTransformer

class DiabetesRAG:
    def __init__(self):
        self.embedder = SentenceTransformer(
            "sentence-transformers/multi-qa-mpnet-base-dot-v1"
        )
        self.index = faiss.IndexFlatL2(768)
        self.documents = []

    def add_document(self, text: str, metadata: dict):
        embedding = self.embedder.encode([text])
        self.index.add(embedding)
        self.documents.append({
            "text": text,
            "metadata": metadata
        })

    def search(self, query: str, k: int = 5) -> str:
        query_emb = self.embedder.encode([query])
        _, idxs = self.index.search(query_emb, k)

        return "\n".join(self.documents[i]["text"] for i in idxs[0])
