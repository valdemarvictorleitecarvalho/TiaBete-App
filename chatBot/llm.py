import logging
import os
from collections.abc import Iterable, Iterator
from functools import lru_cache

import groq
import httpx
from dotenv import load_dotenv

load_dotenv()

logger = logging.getLogger(__name__)

# The free tier allows 8K tokens per minute, and the output limit counts too.
MODELS = (
    os.getenv("GROQ_MODEL") or "openai/gpt-oss-120b",
    os.getenv("GROQ_FALLBACK_MODEL") or "openai/gpt-oss-20b",
)
MAX_COMPLETION_TOKENS = 1024
TIMEOUT_SECONDS = 20


# The SDK wraps network errors only until the response starts: a timeout in the
# middle of a stream comes straight from httpx.
SERVICE_ERRORS = (groq.APIError, httpx.HTTPError)


class ModelUnavailable(Exception):
    """No model could answer."""


class ModelRateLimited(ModelUnavailable):
    """The usage limit of the API key was reached."""


@lru_cache(maxsize=1)
def client() -> groq.Groq:
    # Created on first use, so that the API starts (and refuses doses) without a key.
    api_key = os.getenv("GROQ_API_KEY")
    if not api_key:
        logger.error("GROQ_API_KEY is not set")
        raise ModelUnavailable("GROQ_API_KEY is not set")
    # No SDK retries: on a rate limit they would wait, and the other model has its own limit.
    return groq.Groq(api_key=api_key, max_retries=0, timeout=TIMEOUT_SECONDS)


def ask_llm(messages: list[dict]) -> str:
    response = _create(messages)
    content = response.choices[0].message.content or ""
    return "".join(_without_thinking([content])).strip()


def stream_llm(messages: list[dict]) -> Iterator[str]:
    return _without_thinking(_stream_content(messages))


def _stream_content(messages: list[dict]) -> Iterator[str]:
    stream = _create(messages, stream=True)
    try:
        for chunk in stream:
            delta = chunk.choices[0].delta if chunk.choices else None
            if delta and delta.content:
                yield delta.content
    except SERVICE_ERRORS as error:
        logger.warning("stream interrupted: %s", type(error).__name__)
        raise ModelUnavailable from error


def _create(messages: list[dict], **options):
    rate_limited = False
    for model in MODELS:
        try:
            return client().chat.completions.create(
                model=model,
                messages=messages,
                temperature=0.3,
                max_completion_tokens=MAX_COMPLETION_TOKENS,
                **_reasoning_options(model),
                **options,
            )
        except SERVICE_ERRORS as error:
            status = getattr(error, "status_code", None)
            logger.warning("%s failed: %s (%s)", model, type(error).__name__, status)
            rate_limited = rate_limited or status == 429
            if status == 401:  # Both models use the same key.
                break
    raise ModelRateLimited if rate_limited else ModelUnavailable


def _reasoning_options(model: str) -> dict:
    if not model.startswith("openai/gpt-oss"):
        return {}
    # Reasoning uses up the output limit even when it is hidden, hence the low effort.
    return {"include_reasoning": False, "reasoning_effort": "low"}


def _without_thinking(pieces: Iterable[str]) -> Iterator[str]:
    """Drop a leading <think> block, which some models write inside the answer."""
    start = ""
    answering = False
    for piece in pieces:
        if answering:
            yield piece
            continue
        start = (start + piece).lstrip()
        if "<think>".startswith(start[:7]):
            _, _, start_of_answer = start.partition("</think>")
        else:
            start_of_answer = start
        if start_of_answer:
            answering = True
            yield start_of_answer
