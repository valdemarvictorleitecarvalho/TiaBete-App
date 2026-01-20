import os
from rag import DiabetesRAG
from utils import extract_pdf_text, chunk_text

rag = DiabetesRAG()

PDF_DIR = "data/pdfs"

def ingest_pdf(path, source_name):
    text = extract_pdf_text(path)
    chunks = chunk_text(text)

    for i, chunk in enumerate(chunks):
        rag.add_document(
            text=chunk,
            metadata={
                "source": source_name,
                "chunk_id": i
            }
        )

if __name__ == "__main__":
    for file in os.listdir(PDF_DIR):
        if file.endswith(".pdf"):
            full_path = os.path.join(PDF_DIR, file)
            ingest_pdf(full_path, file)

    rag.save()

    print("PDF ingestion completed.")
