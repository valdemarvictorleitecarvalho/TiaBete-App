import runpy
import sys
from pathlib import Path

import pytest

INGEST_SCRIPT = str(Path(__file__).resolve().parent.parent / "ingest_pdfs.py")


@pytest.fixture
def ingest(load):
    return load("ingest_pdfs")


@pytest.fixture
def pdf_dir(tmp_path):
    directory = tmp_path / "data" / "pdfs"
    directory.mkdir(parents=True)
    return directory


def test_ingest_pdf_adds_one_document_per_chunk(ingest, monkeypatch):
    added = []
    monkeypatch.setattr(ingest, "extract_pdf_text", lambda path: "x" * 700)
    monkeypatch.setattr(ingest.rag, "add_document", lambda **kwargs: added.append(kwargs))

    ingest.ingest_pdf("some/path.pdf", "guide.pdf")

    assert added == [
        {"text": "x" * 600, "metadata": {"source": "guide.pdf", "chunk_id": 0}},
        {"text": "x" * 180, "metadata": {"source": "guide.pdf", "chunk_id": 1}},
    ]


def run_script(monkeypatch, load):
    """Run ingest_pdfs.py as __main__ and return the paths it extracted."""
    extracted = []

    def extract(path):
        extracted.append(path)
        return "text"

    monkeypatch.setattr(load("utils"), "extract_pdf_text", extract)
    runpy.run_path(INGEST_SCRIPT, run_name="__main__")
    return extracted


def test_script_ingests_only_lowercase_pdf_files_and_saves(
    monkeypatch, load, pdf_dir, tmp_path, capsys
):
    for name in ("a.pdf", "b.PDF", "notes.txt"):
        (pdf_dir / name).touch()

    extracted = run_script(monkeypatch, load)

    assert extracted == ["data/pdfs/a.pdf"]
    assert sys.modules["rag"].faiss.read_index("data/faiss.index").ntotal == 1
    assert (tmp_path / "data" / "documents.json").read_text() == "[]"
    assert capsys.readouterr().out == "PDF ingestion completed.\n"


@pytest.mark.xfail(strict=True, reason="BUG ingest_pdfs.py:28 - running twice duplicates vectors")
def test_running_ingestion_twice_does_not_duplicate(monkeypatch, load, pdf_dir):
    (pdf_dir / "a.pdf").touch()

    run_script(monkeypatch, load)
    run_script(monkeypatch, load)

    assert load("rag").faiss.read_index("data/faiss.index").ntotal == 1
