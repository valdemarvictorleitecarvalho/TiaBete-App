import os
import json
import faiss
from sentence_transformers import SentenceTransformer

DATA_DIR = "data"
INDEX_PATH = os.path.join(DATA_DIR, "faiss.index")
DOCS_PATH = os.path.join(DATA_DIR, "documents.json")

class DiabetesRAG:
    def __init__(self):
        self.embedder = SentenceTransformer("sentence-transformers/all-MiniLM-L6-v2")

        os.makedirs(DATA_DIR, exist_ok=True)

        if os.path.exists(INDEX_PATH) and os.path.exists(DOCS_PATH):
            self.index = faiss.read_index(INDEX_PATH)
            with open(DOCS_PATH, "r") as f:
                self.documents = json.load(f)
        else:
            self.index = faiss.IndexFlatL2(384)
            self.documents = []

    def add_document(self, text: str, metadata: dict):
        embedding = self.embedder.encode(
            [text],
            normalize_embeddings=True
        )
        self.index.add(embedding)


    def save(self):
        faiss.write_index(self.index, INDEX_PATH)
        with open(DOCS_PATH, "w") as f:
            json.dump(self.documents, f, indent=2)

    def search(self, query: str, k: int = 4, max_distance: float = 1.2):
        query_emb = self.embed(query)
        distances, indices = self.index.search(query_emb, k)

        results = []
        for dist, idx in zip(distances[0], indices[0]):
            if idx < len(self.documents) and dist < max_distance:
                results.append(self.documents[idx]["text"])

        return "\n".join(results)

    def embed(self, text: str):
        embedding = self.embedder.encode(
            text,
            normalize_embeddings=True
        )
        return embedding.reshape(1, -1)

