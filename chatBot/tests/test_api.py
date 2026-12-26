import json

import pytest
from fastapi.testclient import TestClient

from conftest import completion, stream_chunk


@pytest.fixture
def api(load):
    return load("api")


@pytest.fixture
def llm(api):
    import llm

    return llm.client.chat.completions


@pytest.fixture
def client(api):
    return TestClient(api.app, raise_server_exceptions=False)


def sse_tokens(body):
    events = [event for event in body.split("\n\n") if event]
    return [json.loads(event.removeprefix("data: "))["token"] for event in events]


def test_health(client):
    response = client.get("/health")

    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


def test_chat_returns_model_answer_for_stripped_question(client, llm):
    llm.response = completion("  Drink water.  ")

    response = client.post("/chat", json={"question": "  what is diabetes?  "})

    assert response.status_code == 200
    assert response.json() == {"answer": "Drink water."}
    assert llm.calls[0]["messages"][1] == {"role": "user", "content": "what is diabetes?"}


def test_chat_accepts_question_at_the_limit_after_stripping(client, llm):
    client.post("/chat", json={"question": "  " + "a" * 1000 + "  "})

    assert len(llm.calls) == 1


def test_chat_refuses_long_question_with_status_200_and_no_model_call(client, llm):
    response = client.post("/chat", json={"question": "a" * 1001})

    assert response.status_code == 200
    assert response.json() == {"answer": "Por favor, envie uma pergunta mais curta."}
    assert llm.calls == []


def test_chat_sends_blank_question_to_the_model(client, llm):
    response = client.post("/chat", json={"question": "   "})

    assert response.status_code == 200
    assert llm.calls[0]["messages"][1]["content"] == ""


@pytest.mark.parametrize("payload", [{}, {"question": None}, {"question": 5}])
def test_chat_rejects_invalid_payload(client, llm, payload):
    assert client.post("/chat", json=payload).status_code == 422
    assert llm.calls == []


def test_chat_returns_500_when_the_model_fails(client, llm):
    llm.error = RuntimeError("groq down")

    assert client.post("/chat", json={"question": "hi"}).status_code == 500


def test_stream_emits_one_server_sent_event_per_token(client, llm):
    llm.chunks = [stream_chunk("Olá"), stream_chunk(None), stream_chunk('"a"\nb')]

    response = client.post("/chat/stream", json={"question": "  hi  "})

    assert response.status_code == 200
    assert response.headers["content-type"].startswith("text/event-stream")
    assert sse_tokens(response.text) == ["Olá", '"a"\nb']
    # Unlike /chat, the question is not stripped.
    assert llm.calls[0]["messages"][1]["content"] == "  hi  "


def test_stream_forwards_long_question_to_the_model(client, llm):
    client.post("/chat/stream", json={"question": "a" * 5000})

    assert len(llm.calls[0]["messages"][1]["content"]) == 5000


def test_stream_rejects_non_object_body(client):
    assert client.post("/chat/stream", json=["hi"]).status_code == 422


def test_stream_returns_500_without_question(client):
    assert client.post("/chat/stream", json={}).status_code == 500


def test_stream_propagates_model_error_after_headers_are_sent(api, llm):
    llm.error = RuntimeError("groq down")

    with pytest.raises(RuntimeError, match="groq down"):
        TestClient(api.app).post("/chat/stream", json={"question": "hi"})


@pytest.mark.parametrize(
    ("origin", "allowed"),
    [("http://localhost:5173", "http://localhost:5173"), ("http://evil.example", None)],
)
def test_cors_allows_only_the_vite_dev_server(client, origin, allowed):
    response = client.get("/health", headers={"Origin": origin})

    assert response.headers.get("access-control-allow-origin") == allowed


@pytest.mark.xfail(strict=True, reason="BUG api.py:41 - missing 'question' raises KeyError (500)")
def test_stream_without_question_is_a_client_error(client):
    assert client.post("/chat/stream", json={}).status_code == 422


@pytest.mark.xfail(strict=True, reason="BUG api.py:41 - 'question' type is never validated")
def test_stream_rejects_non_string_question(client, llm):
    response = client.post("/chat/stream", json={"question": 5})

    assert response.status_code == 422
    assert llm.calls == []


@pytest.mark.xfail(strict=True, reason="BUG api.py:40-44 - MAX_CHARS is not applied to streaming")
def test_stream_does_not_forward_long_question(client, llm):
    client.post("/chat/stream", json={"question": "a" * 1001})

    assert llm.calls == []
