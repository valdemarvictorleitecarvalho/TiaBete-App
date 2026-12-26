"""Shared fixtures: every external dependency is replaced by an offline fake.

The modules under test build clients and read files at import time, so each test
imports them again, after the fakes are installed and the cwd is a temp dir.
"""

import hashlib
import importlib
import socket
import sys
import types
from types import SimpleNamespace

import groq
import httpx
import numpy as np
import pytest

sys.dont_write_bytecode = True

APP_MODULES = ("api", "assistant", "llm", "main", "rag", "utils", "security", "prompt", "ingest_pdfs")
DIMENSION = 384


def completion(content):
    """Shape of a non-streaming Groq response."""
    return SimpleNamespace(choices=[SimpleNamespace(message=SimpleNamespace(content=content))])


def stream_chunk(content):
    """Shape of one streaming Groq chunk."""
    return SimpleNamespace(choices=[SimpleNamespace(delta=SimpleNamespace(content=content))])


def status_error(status):
    """The exception that the real SDK raises for this HTTP status."""
    request = httpx.Request("POST", "https://api.groq.com/openai/v1/chat/completions")
    classes = {401: groq.AuthenticationError, 404: groq.NotFoundError, 429: groq.RateLimitError}
    error = classes.get(status, groq.InternalServerError)
    return error(f"status {status}", response=httpx.Response(status, request=request), body=None)


def connection_error():
    return groq.APIConnectionError(request=httpx.Request("POST", "https://api.groq.com"))


class FakeCompletions:
    def __init__(self):
        self.calls = []
        self.errors = {}  # model name -> exception
        self.response = completion("fake answer")
        self.chunks = [stream_chunk("Hel"), stream_chunk("lo")]
        self.error = None

    def create(self, **kwargs):
        self.calls.append(kwargs)
        error = self.error or self.errors.get(kwargs["model"])
        if error:
            raise error
        return iter(self.chunks) if kwargs.get("stream") else self.response


class FakeGroq:
    def __init__(self, **options):
        self.options = options
        self.chat = SimpleNamespace(completions=FakeCompletions())


def vector_for(text):
    """Deterministic unit vector: equal texts are at distance zero."""
    seed = int.from_bytes(hashlib.sha256(text.encode()).digest()[:4], "big")
    vector = np.random.default_rng(seed).standard_normal(DIMENSION).astype("float32")
    return vector / np.linalg.norm(vector)


class FakeSentenceTransformer:
    def __init__(self, model_name):
        self.model_name = model_name
        self.calls = []

    def encode(self, texts, normalize_embeddings=False):
        self.calls.append((texts, normalize_embeddings))
        if isinstance(texts, str):
            return vector_for(texts)
        return np.stack([vector_for(text) for text in texts])


def _module(name, **attributes):
    module = types.ModuleType(name)
    module.__dict__.update(attributes)
    return module


@pytest.fixture(autouse=True)
def isolated_environment(monkeypatch, tmp_path):
    def refuse_network(*args, **kwargs):
        raise AssertionError("tests must not open network connections")

    monkeypatch.setattr(socket.socket, "connect", refuse_network)
    monkeypatch.setattr(socket, "getaddrinfo", refuse_network)

    monkeypatch.setattr(groq, "Groq", FakeGroq)
    monkeypatch.setitem(
        sys.modules,
        "sentence_transformers",
        _module("sentence_transformers", SentenceTransformer=FakeSentenceTransformer),
    )
    # The real load_dotenv would read a developer's .env file.
    monkeypatch.setitem(sys.modules, "dotenv", _module("dotenv", load_dotenv=lambda *a, **k: False))
    monkeypatch.setenv("GROQ_API_KEY", "test-key")
    monkeypatch.delenv("GROQ_MODEL", raising=False)
    monkeypatch.delenv("GROQ_FALLBACK_MODEL", raising=False)

    # Nothing may depend on the cwd.
    monkeypatch.chdir(tmp_path)

    for name in APP_MODULES:
        sys.modules.pop(name, None)
    # DATA_DIR is absolute: without this the suite would write to the real index.
    monkeypatch.setattr(importlib.import_module("rag"), "DATA_DIR", tmp_path / "data")
    yield
    for name in APP_MODULES:
        sys.modules.pop(name, None)


@pytest.fixture
def load():
    return importlib.import_module


@pytest.fixture
def completions(load):
    """The stand-in for the Groq chat endpoint."""
    return load("llm").client().chat.completions


@pytest.fixture
def index_documents(load):
    """Fill the search index with {text: source}. An equal question is at distance zero."""

    def index(texts):
        guidelines = load("rag").DiabetesRAG()
        guidelines.add_documents(
            [{"text": text, "metadata": {"source": source}} for text, source in texts.items()]
        )
        guidelines.save()

    return index


@pytest.fixture
def empty_index(index_documents):
    index_documents({})
