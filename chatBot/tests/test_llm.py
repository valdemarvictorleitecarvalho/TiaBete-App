import pytest

from conftest import completion, stream_chunk


@pytest.fixture
def llm(load):
    return load("llm")


def test_client_uses_api_key_from_environment(llm):
    assert llm.client.api_key == "test-key"


def test_ask_llm_request_and_stripped_answer(llm):
    calls = llm.client.chat.completions.calls
    llm.client.chat.completions.response = completion("\n answer \n")

    assert llm.ask_llm("question?") == "answer"
    assert calls[0]["model"] == "llama-3.1-8b-instant"
    assert calls[0]["max_tokens"] == 1024
    assert calls[0]["temperature"] == 0.3
    assert "stream" not in calls[0]
    system, user = calls[0]["messages"]
    assert system == {
        "role": "system",
        "content": (
            "Você é um assistente educacional especializado em diabetes. "
            "Não faça diagnóstico médico. "
            "Não solicite dados pessoais. "
            "Use linguagem simples e clara."
        ),
    }
    assert user == {"role": "user", "content": "question?"}


def test_stream_llm_request_and_tokens(llm):
    assert list(llm.stream_llm("question?")) == ["Hel", "lo"]

    call = llm.client.chat.completions.calls[0]
    assert call["model"] == "llama-3.1-8b-instant"
    assert call["max_tokens"] == 2048
    assert call["temperature"] == 0.4
    assert call["stream"] is True
    assert call["messages"] == [
        {"role": "system", "content": "Você é um assistente sobre diabetes."},
        {"role": "user", "content": "question?"},
    ]


def test_stream_llm_skips_empty_deltas(llm):
    empty_delta = stream_chunk("x")
    empty_delta.choices[0].delta = None
    llm.client.chat.completions.chunks = [
        empty_delta,
        stream_chunk(None),
        stream_chunk(""),
        stream_chunk("ok"),
    ]

    assert list(llm.stream_llm("q")) == ["ok"]


def test_stream_llm_calls_the_model_only_when_consumed(llm):
    llm.stream_llm("q")

    assert llm.client.chat.completions.calls == []


@pytest.mark.xfail(strict=True, reason="BUG llm.py:45 - content=None raises AttributeError")
def test_ask_llm_handles_empty_content(llm):
    llm.client.chat.completions.response = completion(None)

    assert llm.ask_llm("q") == ""


@pytest.mark.xfail(strict=True, reason="BUG llm.py:51 - streaming prompt drops the safety rules")
def test_stream_llm_forbids_medical_diagnosis(llm):
    list(llm.stream_llm("q"))

    system = llm.client.chat.completions.calls[0]["messages"][0]["content"]
    assert "Não faça diagnóstico" in system
