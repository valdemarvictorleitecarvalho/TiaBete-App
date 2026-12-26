import importlib
import json
import sys
from pathlib import Path

import faiss
import pytest

CHATBOT_DIR = Path(__file__).resolve().parent.parent


@pytest.fixture
def rag_module(load):
    return load("rag")


@pytest.fixture
def rag(rag_module):
    return rag_module.DiabetesRAG()


def document(text, source="a.pdf"):
    return {"text": text, "metadata": {"source": source, "chunk_id": 0}}


def texts(results):
    return [result["text"] for result in results]


def test_starts_empty_with_the_multilingual_model(rag):
    assert rag.embedder.model_name == "sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2"
    assert rag.index.ntotal == 0
    assert rag.index.d == 384
    assert rag.documents == []


def test_add_documents_keeps_text_metadata_and_one_normalized_vector_each(rag):
    rag.add_documents([document("insulin"), document("carbs", "b.pdf")])

    assert rag.index.ntotal == 2
    assert rag.documents == [document("insulin"), document("carbs", "b.pdf")]
    assert rag.embedder.calls == [(["insulin", "carbs"], True)]


def test_add_no_documents(rag):
    rag.add_documents([])

    assert rag.index.ntotal == 0


def test_search_returns_close_documents_nearest_first(rag):
    rag.add_documents([document("alpha"), document("beta"), document("gamma")])

    results = rag.search("beta", max_distance=10)

    assert results[0] == document("beta")
    assert sorted(texts(results)) == ["alpha", "beta", "gamma"]


def test_search_respects_k(rag):
    rag.add_documents([document("alpha"), document("beta"), document("gamma")])

    assert texts(rag.search("gamma", k=1, max_distance=10)) == ["gamma"]


def test_search_drops_results_beyond_max_distance(rag):
    rag.add_documents([document("alpha"), document("beta")])

    # Random unit vectors are about 2.0 apart, above the default.
    assert texts(rag.search("alpha")) == ["alpha"]
    assert rag.search("alpha", max_distance=0) == []


@pytest.fixture
def rag_with_distances(rag, monkeypatch):
    """`rag_with_distances({text: distance})`: the vector search returns these distances."""

    def build(distances):
        rag.add_documents([document(text) for text in distances])
        values = list(distances.values())
        order = sorted(range(len(values)), key=values.__getitem__)
        monkeypatch.setattr(
            rag.index, "search", lambda _, k: ([[values[i] for i in order[:k]]], [order[:k]])
        )
        return rag

    return build


def test_search_rescues_a_rare_word_that_the_model_does_not_know(rag_with_distances):
    rag = rag_with_distances({"conceito geral": 1.0, "conhecida como “diabulimia”": 1.25})

    assert texts(rag.search("O que é Diabulimia?")) == [
        "conhecida como “diabulimia”",
        "conceito geral",
    ]


def test_search_does_not_rescue_a_rare_word_in_an_unrelated_text(rag_with_distances):
    rag = rag_with_distances({"insulina no porta-luvas do automóvel": 1.55})

    assert rag.search("Como trocar o pneu do automóvel?") == []


def test_search_gives_no_bonus_to_common_or_short_words(rag_with_distances):
    common = {f"insulina {n}": 1.25 for n in range(6)}
    rag = rag_with_distances({**common, "carro": 1.25})

    assert rag.search("insulina no carro") == []


def test_search_on_empty_index_returns_nothing(rag):
    assert rag.search("anything", max_distance=10) == []


def test_save_and_load_round_trip(rag_module, rag):
    rag.add_documents([document("atenção")])
    rag.save()

    loaded = rag_module.DiabetesRAG.load()

    assert loaded.documents == [document("atenção")]
    assert texts(loaded.search("atenção")) == ["atenção"]


@pytest.mark.parametrize("filename", ["faiss.index", "documents.json"])
def test_load_fails_clearly_when_a_file_is_missing(rag_module, rag, filename):
    rag.add_documents([document("alpha")])
    rag.save()
    (rag_module.DATA_DIR / filename).unlink()

    with pytest.raises(rag_module.IndexDataError, match="ingest_pdfs.py"):
        rag_module.DiabetesRAG.load()


def test_load_fails_clearly_when_counts_differ(rag_module, rag):
    rag.add_documents([document("alpha"), document("beta")])
    rag.documents.pop()
    rag.save()

    with pytest.raises(rag_module.IndexDataError, match="2 vetores.*1 documentos"):
        rag_module.DiabetesRAG.load()


def test_data_dir_does_not_depend_on_cwd():
    sys.modules.pop("rag")

    assert importlib.import_module("rag").DATA_DIR == CHATBOT_DIR / "data"


def test_committed_index_matches_committed_documents_and_covers_every_pdf():
    index = faiss.read_index(str(CHATBOT_DIR / "data" / "faiss.index"))
    documents = json.loads((CHATBOT_DIR / "data" / "documents.json").read_text(encoding="utf-8"))
    pdfs = {path.name for path in (CHATBOT_DIR / "data" / "pdfs").glob("*.pdf")}

    assert index.ntotal == len(documents) > 0
    assert len(pdfs) == 7
    assert {document["metadata"]["source"] for document in documents} == pdfs
    assert set(importlib.import_module("rag").DOCUMENT_TITLES) == pdfs
