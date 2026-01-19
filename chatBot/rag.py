import faiss
import numpy as np
from sentence_transformers import SentenceTransformer

class DiabetesRAG:
    def __init__(self):
        self.embedder = SentenceTransformer(
            "sentence-transformers/all-MiniLM-L6-v2"
        )
        self.index = faiss.IndexFlatL2(384)
        self.documents = []

    def add_document(self, text: str):
        embedding = self.embedder.encode([text])
        self.index.add(np.array(embedding))
        self.documents.append(text)

    def search(self, query: str, k: int = 3) -> str:
        query_emb = self.embedder.encode([query])
        _, idxs = self.index.search(np.array(query_emb), k)

        return "\n".join(self.documents[i] for i in idxs[0])