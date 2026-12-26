import logging

import httpx
import pytest

from conftest import completion, connection_error, status_error, stream_chunk

PRIMARY = "openai/gpt-oss-120b"
FALLBACK = "openai/gpt-oss-20b"
MESSAGES = [{"role": "user", "content": "q"}]


@pytest.fixture
def llm(load):
    return load("llm")


@pytest.fixture(params=["ask", "stream"])
def generate(request, llm):
    """Both ways to call the model, returning the whole text."""
    if request.param == "ask":
        return lambda: llm.ask_llm(MESSAGES)
    return lambda: "".join(llm.stream_llm(MESSAGES))


def models(completions):
    return [call["model"] for call in completions.calls]


def test_client_uses_the_key_and_leaves_retries_to_the_fallback(llm):
    options = llm.client().options

    assert options["api_key"] == "test-key"
    assert options["max_retries"] == 0


def test_request_hides_and_limits_reasoning(generate, completions):
    generate()

    call = completions.calls[0]
    assert call["model"] == PRIMARY
    assert call["messages"] == MESSAGES
    assert call["include_reasoning"] is False
    assert call["reasoning_effort"] == "low"
    assert call["max_completion_tokens"] == 1024


def test_ask_strips_the_answer(llm, completions):
    completions.response = completion("\n answer \n")

    assert llm.ask_llm(MESSAGES) == "answer"


def test_ask_handles_empty_content(llm, completions):
    completions.response = completion(None)

    assert llm.ask_llm(MESSAGES) == ""


def test_stream_skips_empty_chunks(llm, completions):
    empty_delta = stream_chunk("x")
    empty_delta.choices[0].delta = None
    no_choices = stream_chunk("x")
    no_choices.choices = []
    completions.chunks = [empty_delta, no_choices, stream_chunk(None), stream_chunk("ok")]

    assert list(llm.stream_llm(MESSAGES)) == ["ok"]


def test_reasoning_field_is_never_returned(generate, completions):
    completions.response = completion("resposta")
    completions.response.choices[0].message.reasoning = "SEGREDO"
    chunk = stream_chunk(None)
    chunk.choices[0].delta.reasoning = "SEGREDO"
    completions.chunks = [chunk, stream_chunk("resposta")]

    assert generate() == "resposta"


def test_inline_thinking_of_another_model_is_removed(generate, completions):
    text = "<think>SEGREDO</think>resposta"
    completions.response = completion(text)
    completions.chunks = [stream_chunk(character) for character in text]

    assert generate() == "resposta"


def test_unfinished_thinking_gives_no_text(generate, completions):
    completions.response = completion("<think>SEGREDO")
    completions.chunks = [stream_chunk("<think>"), stream_chunk("SEGREDO")]

    assert generate() == ""


@pytest.mark.parametrize(
    "error", [status_error(429), status_error(404), status_error(503), connection_error(), httpx.ReadTimeout("slow")]
)
def test_falls_back_to_the_smaller_model(generate, completions, error):
    completions.errors = {PRIMARY: error}

    assert generate() in ("fake answer", "Hello")
    assert models(completions) == [PRIMARY, FALLBACK]


def test_reports_rate_limit_when_both_models_refuse(generate, llm, completions):
    completions.error = status_error(429)

    with pytest.raises(llm.ModelRateLimited):
        generate()
    assert models(completions) == [PRIMARY, FALLBACK]


def test_reports_unavailable_when_both_models_fail(generate, llm, completions):
    completions.error = status_error(503)

    with pytest.raises(llm.ModelUnavailable) as raised:
        generate()
    assert not isinstance(raised.value, llm.ModelRateLimited)


def test_invalid_key_does_not_try_the_other_model(generate, llm, completions):
    completions.error = status_error(401)

    with pytest.raises(llm.ModelUnavailable):
        generate()
    assert models(completions) == [PRIMARY]


@pytest.mark.parametrize(
    "error",
    [connection_error(), httpx.ReadTimeout("slow"), httpx.RemoteProtocolError("closed")],
)
def test_failure_in_the_middle_of_the_stream_is_reported(llm, completions, error):
    def chunks():
        yield stream_chunk("Ol")
        raise error

    completions.chunks = chunks()
    stream = llm.stream_llm(MESSAGES)

    assert next(stream) == "Ol"
    with pytest.raises(llm.ModelUnavailable):
        next(stream)


def test_missing_key_is_reported_without_a_call(monkeypatch, load, caplog):
    monkeypatch.delenv("GROQ_API_KEY")
    llm = load("llm")

    with caplog.at_level(logging.ERROR), pytest.raises(llm.ModelUnavailable):
        llm.ask_llm(MESSAGES)
    assert "GROQ_API_KEY" in caplog.text


def test_models_can_be_overridden_by_environment(monkeypatch, load):
    monkeypatch.setenv("GROQ_MODEL", "model-a")
    monkeypatch.setenv("GROQ_FALLBACK_MODEL", "model-b")
    llm = load("llm")
    completions = llm.client().chat.completions
    completions.errors = {"model-a": status_error(429)}

    llm.ask_llm(MESSAGES)

    assert models(completions) == ["model-a", "model-b"]
    # Models outside the gpt-oss family may reject the reasoning options.
    assert "include_reasoning" not in completions.calls[0]
