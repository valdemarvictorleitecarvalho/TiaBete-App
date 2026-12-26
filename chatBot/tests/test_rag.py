import json
from pathlib import Path

import faiss
import pytest

from conftest import vector_for

CHATBOT_DIR = Path(__file__).resolve().parent.parent


@pytest.fixture
def rag_module(load):
    return load("rag")


@pytest.fixture
def rag(rag_module):
    return rag_module.DiabetesRAG()


def seed(rag, *texts):
    """Fill index and documents directly, because add_document loses the text."""
    for text in texts:
        rag.index.add(vector_for(text).reshape(1, -1))
        rag.documents.append({"text": text, "metadata": {}})


def test_starts_empty_and_creates_data_dir(rag, tmp_path):
    assert rag.embedder.model_name == "sentence-transformers/all-MiniLM-L6-v2"
    assert rag.index.ntotal == 0
    assert rag.index.d == 384
    assert rag.documents == []
    assert (tmp_path / "data").is_dir()


def test_add_document_indexes_a_normalized_embedding(rag):
    rag.add_document("insulin", {"source": "a.pdf"})

    assert rag.index.ntotal == 1
    assert rag.embedder.calls == [(["insulin"], True)]


def test_embed_returns_a_single_row_matrix(rag):
    assert rag.embed("insulin").shape == (1, 384)
    assert rag.embedder.calls == [("insulin", True)]


def test_search_joins_close_documents_nearest_first(rag):
    seed(rag, "alpha", "beta", "gamma")

    results = rag.search("beta", max_distance=10).split("\n")

    assert results[0] == "beta"
    assert sorted(results) == ["alpha", "beta", "gamma"]


def test_search_respects_k(rag):
    seed(rag, "alpha", "beta", "gamma")

    assert rag.search("gamma", k=1) == "gamma"


def test_search_drops_results_beyond_max_distance(rag):
    seed(rag, "alpha", "beta", "gamma")

    # Random unit vectors are about 2.0 apart, above the 1.2 default.
    assert rag.search("alpha") == "alpha"
    assert rag.search("alpha", max_distance=0) == ""


def test_search_on_empty_index_returns_empty_string(rag):
    assert rag.search("anything") == ""


def test_search_ignores_vectors_without_a_document(rag):
    rag.add_document("orphan", {})

    assert rag.search("orphan") == ""


def test_save_and_reload_round_trip(rag_module, rag, tmp_path):
    seed(rag, "alpha")
    rag.save()

    reloaded = rag_module.DiabetesRAG()

    assert reloaded.index.ntotal == 1
    assert reloaded.documents == [{"text": "alpha", "metadata": {}}]
    assert reloaded.search("alpha") == "alpha"
    assert json.loads((tmp_path / "data" / "documents.json").read_text()) == reloaded.documents


@pytest.mark.parametrize("filename", ["faiss.index", "documents.json"])
def test_starts_empty_when_only_one_data_file_exists(rag_module, rag, tmp_path, filename):
    seed(rag, "alpha")
    rag.save()
    (tmp_path / "data" / filename).unlink()

    fresh = rag_module.DiabetesRAG()

    assert fresh.index.ntotal == 0
    assert fresh.documents == []


@pytest.mark.xfail(strict=True, reason="BUG rag.py:24-29 - add_document discards text and metadata")
def test_add_document_stores_text_and_metadata(rag):
    rag.add_document("insulin", {"source": "a.pdf"})

    assert rag.documents == [{"text": "insulin", "metadata": {"source": "a.pdf"}}]


@pytest.mark.xfail(strict=True, reason="BUG rag.py:6 - data dir depends on the current directory")
def test_data_dir_does_not_depend_on_cwd(rag_module):
    assert Path(rag_module.DATA_DIR).resolve() == CHATBOT_DIR / "data"


@pytest.mark.xfail(strict=True, reason="BUG data/ - 3556 vectors but only 1899 documents")
def test_committed_index_matches_committed_documents():
    index = faiss.read_index(str(CHATBOT_DIR / "data" / "faiss.index"))
    documents = json.loads((CHATBOT_DIR / "data" / "documents.json").read_text(encoding="utf-8"))

    assert index.ntotal == len(documents)
