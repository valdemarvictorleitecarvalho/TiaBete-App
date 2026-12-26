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

import numpy as np
import pytest

sys.dont_write_bytecode = True

APP_MODULES = ("api", "llm", "chat", "rag", "utils", "security", "prompt", "ingest_pdfs")
DIMENSION = 384


def completion(content):
    """Shape of a non-streaming Groq response."""
    return SimpleNamespace(choices=[SimpleNamespace(message=SimpleNamespace(content=content))])


def stream_chunk(content):
    """Shape of one streaming Groq chunk."""
    return SimpleNamespace(choices=[SimpleNamespace(delta=SimpleNamespace(content=content))])


class FakeCompletions:
    def __init__(self):
        self.calls = []
        self.response = completion("fake answer")
        self.chunks = [stream_chunk("Hel"), stream_chunk("lo")]
        self.error = None

    def create(self, **kwargs):
        self.calls.append(kwargs)
        if self.error:
            raise self.error
        return iter(self.chunks) if kwargs.get("stream") else self.response


class FakeGroq:
    def __init__(self, api_key=None):
        self.api_key = api_key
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

    monkeypatch.setitem(sys.modules, "groq", _module("groq", Groq=FakeGroq))
    monkeypatch.setitem(
        sys.modules,
        "sentence_transformers",
        _module("sentence_transformers", SentenceTransformer=FakeSentenceTransformer),
    )
    # The real load_dotenv would read a developer's .env file.
    monkeypatch.setitem(sys.modules, "dotenv", _module("dotenv", load_dotenv=lambda *a, **k: False))
    monkeypatch.setenv("GROQ_API_KEY", "test-key")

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
