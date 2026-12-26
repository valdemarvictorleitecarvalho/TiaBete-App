import json
import re
from collections import Counter
from pathlib import Path

import faiss
from sentence_transformers import SentenceTransformer

DATA_DIR = Path(__file__).resolve().parent / "data"
# The index and the queries must use the same model: changing it requires
# running ingest_pdfs.py again.
EMBEDDING_MODEL = "sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2"
EMBEDDING_DIMENSION = 384
# The model does not know rare terms such as "diabulimia", so a text with the
# exact word gets closer. The bonus is too small to bring in unrelated texts.
RARE_WORD_BONUS = 0.3
RARE_WORD_MAX_DOCUMENTS = 5
CANDIDATES = 100
# Squared L2. Measured on 44 questions: on-topic and off-topic overlap a little
# around this value, so an unrelated question can still match now and then.
MAX_DISTANCE = 1.15


class IndexDataError(RuntimeError):
    """The files in data/ are missing or do not match each other."""


class DiabetesRAG:
    def __init__(self):
        self.embedder = SentenceTransformer(EMBEDDING_MODEL)
        self.index = faiss.IndexFlatL2(EMBEDDING_DIMENSION)
        self.documents = []

    @classmethod
    def load(cls):
        index_path, documents_path = _paths()
        if not index_path.exists() or not documents_path.exists():
            raise IndexDataError(f"Índice não encontrado em {DATA_DIR}. Rode ingest_pdfs.py.")

        index = faiss.read_index(str(index_path))
        documents = json.loads(documents_path.read_text(encoding="utf-8"))
        if index.ntotal != len(documents):
            raise IndexDataError(
                f"Índice inconsistente: {index.ntotal} vetores para {len(documents)} documentos. "
                "Rode ingest_pdfs.py."
            )

        rag = cls()
        rag.index = index
        rag.documents = documents
        return rag

    def add_documents(self, documents: list[dict]):
        if not documents:
            return
        texts = [document["text"] for document in documents]
        self.index.add(self.embedder.encode(texts, normalize_embeddings=True))
        self.documents.extend(documents)

    def save(self):
        index_path, documents_path = _paths()
        DATA_DIR.mkdir(parents=True, exist_ok=True)
        faiss.write_index(self.index, str(index_path))
        documents_path.write_text(
            json.dumps(self.documents, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
        )

    def search(self, query: str, k: int = 4, max_distance: float = MAX_DISTANCE) -> list[dict]:
        """The documents closest to the query, nearest first; empty when none is close enough."""
        query_embedding = self.embedder.encode([query], normalize_embeddings=True)
        distances, indices = self.index.search(query_embedding, max(k, CANDIDATES))
        rare_words = self._rare_words(query)

        found = []
        for distance, index in zip(distances[0], indices[0]):
            if index < 0:  # FAISS pads missing results with -1.
                continue
            document = self.documents[index]
            if rare_words & _words(document["text"]):
                distance -= RARE_WORD_BONUS
            if distance < max_distance:
                found.append((distance, document))
        found.sort(key=lambda item: item[0])
        return [document for _, document in found[:k]]

    def _rare_words(self, query: str) -> set[str]:
        words = _words(query)
        counts = Counter(
            word for document in self.documents for word in words & _words(document["text"])
        )
        return {word for word, count in counts.items() if count <= RARE_WORD_MAX_DOCUMENTS}


def _words(text: str) -> set[str]:
    """Words with six letters or more: shorter ones say little about the subject."""
    return set(re.findall(r"[^\W\d_]{6,}", text.lower()))


def _paths():
    return DATA_DIR / "faiss.index", DATA_DIR / "documents.json"
