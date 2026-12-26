"""The one path from a question to an answer, shared by both routes and the terminal."""

import re
from collections.abc import Iterable, Iterator

from llm import ModelRateLimited, ModelUnavailable, ask_llm, stream_llm
from prompt import build_messages
from security import DOSE_REFUSAL, is_dose_request, sanitize, suggests_dose

MAX_CHARS = 1000
TOO_LONG = "Por favor, envie uma pergunta mais curta."
RATE_LIMITED = (
    "O assistente atingiu o limite de uso por enquanto. Aguarde um minuto e tente de novo; "
    "se continuar, tente mais tarde. Em uma emergência, ligue 192 (SAMU)."
)
UNAVAILABLE = (
    "O assistente está indisponível no momento. Tente de novo mais tarde. "
    "Em uma emergência, ligue 192 (SAMU)."
)
EMPTY = "Não consegui responder a essa pergunta. Tente escrever de outra forma."


def answer(question: str) -> str:
    question = question.strip()
    fixed = _fixed_answer(question)
    if fixed:
        return fixed
    try:
        text = ask_llm(build_messages(sanitize(question)))
    except ModelUnavailable as error:
        return _failure_message(error)
    if suggests_dose(text):
        return DOSE_REFUSAL
    return text or EMPTY


def stream_answer(question: str) -> Iterator[str]:
    question = question.strip()
    fixed = _fixed_answer(question)
    if fixed:
        yield fixed
        return

    sent = ""
    try:
        for sentence in _sentences(stream_llm(build_messages(sanitize(question)))):
            if suggests_dose(sent + sentence):
                yield _after(sent, DOSE_REFUSAL)
                return
            sent += sentence
            yield sentence
    except ModelUnavailable as error:
        yield _after(sent, _failure_message(error))
        return
    if not sent.strip():
        yield EMPTY


def _fixed_answer(question: str) -> str | None:
    if len(question) > MAX_CHARS:
        return TOO_LONG
    if is_dose_request(question):
        return DOSE_REFUSAL
    return None


def _failure_message(error: ModelUnavailable) -> str:
    return RATE_LIMITED if isinstance(error, ModelRateLimited) else UNAVAILABLE


def _after(sent: str, text: str) -> str:
    return f"\n\n{text}" if sent else text


def _sentences(pieces: Iterable[str]) -> Iterator[str]:
    """Group the tokens, so that a dose is seen whole before any of it is sent."""
    pending = ""
    for piece in pieces:
        pending += piece
        *complete, pending = re.split(r"(?<=[.!?]\s)|(?<=\n)", pending)
        yield from filter(None, complete)
    if pending:
        yield pending
