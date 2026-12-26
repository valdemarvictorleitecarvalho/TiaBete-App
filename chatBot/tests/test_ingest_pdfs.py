import json
import runpy
from pathlib import Path

import faiss
import pytest

INGEST_SCRIPT = str(Path(__file__).resolve().parent.parent / "ingest_pdfs.py")
REFERENCES = "Franz MJ et al. Diabetes Care 2003; 26: S51-S61. J Pediatr 1991; 119: 531-7."


@pytest.fixture
def data_dir(tmp_path):
    directory = tmp_path / "data"
    (directory / "pdfs").mkdir(parents=True)
    return directory


@pytest.fixture
def run(monkeypatch, load, data_dir):
    """Run ingest_pdfs.py as __main__; `texts` maps each PDF name to its text."""

    def run_script(texts):
        for name in texts:
            (data_dir / "pdfs" / name).touch()
        monkeypatch.setattr(load("utils"), "extract_pdf_text", lambda path: texts[Path(path).name])
        runpy.run_path(INGEST_SCRIPT, run_name="__main__")
        documents = json.loads((data_dir / "documents.json").read_text(encoding="utf-8"))
        return faiss.read_index(str(data_dir / "faiss.index")), documents

    return run_script


def test_stores_one_text_per_vector_with_its_source(run):
    index, documents = run({"b.pdf": "x" * 400, "a.pdf": "atenção"})

    assert index.ntotal == 3
    assert documents == [
        {"text": "atenção", "metadata": {"source": "a.pdf", "chunk_id": 0}},
        {"text": "x" * 360, "metadata": {"source": "b.pdf", "chunk_id": 0}},
        {"text": "x" * 120, "metadata": {"source": "b.pdf", "chunk_id": 1}},
    ]


def test_running_twice_gives_the_same_index(run):
    first_index, first_documents = run({"a.pdf": "texto"})
    second_index, second_documents = run({"a.pdf": "texto"})

    assert first_index.ntotal == second_index.ntotal == 1
    assert first_documents == second_documents


def test_accepts_uppercase_extension_and_ignores_other_files(run, data_dir):
    (data_dir / "pdfs" / "notes.txt").touch()

    _, documents = run({"b.PDF": "texto"})

    assert [document["metadata"]["source"] for document in documents] == ["b.PDF"]


def test_leaves_reference_lists_out(run):
    _, documents = run({"a.pdf": "texto", "b.pdf": REFERENCES, "c.pdf": "outro"})

    assert [document["text"] for document in documents] == ["texto", "outro"]


def test_reports_counts_per_document(run, capsys):
    run({"a.pdf": "texto"})

    assert "a.pdf: 1" in capsys.readouterr().out
