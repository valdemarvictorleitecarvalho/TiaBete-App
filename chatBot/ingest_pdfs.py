"""Rebuild the search index from scratch with every PDF in data/pdfs."""

from collections import Counter

import rag
from utils import chunk_text, extract_pdf_text, is_reference_list


def read_documents() -> list[dict]:
    documents = []
    for path in sorted((rag.DATA_DIR / "pdfs").iterdir()):
        if path.suffix.lower() != ".pdf":
            continue
        chunks = [chunk for chunk in chunk_text(extract_pdf_text(str(path))) if not is_reference_list(chunk)]
        documents += [
            {"text": chunk, "metadata": {"source": path.name, "chunk_id": chunk_id}}
            for chunk_id, chunk in enumerate(chunks)
        ]
    return documents


if __name__ == "__main__":
    index = rag.DiabetesRAG()
    index.add_documents(read_documents())
    index.save()

    counts = Counter(document["metadata"]["source"] for document in index.documents)
    for source, count in counts.items():
        print(f"{source}: {count}")
    print(f"Total: {index.index.ntotal} vetores, {len(index.documents)} documentos")
