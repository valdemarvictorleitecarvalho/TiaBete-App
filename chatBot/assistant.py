"""The one path from a question to an answer, shared by both routes and the terminal."""

import re
from collections.abc import Iterable, Iterator

from llm import ModelRateLimited, ModelUnavailable, ask_llm, stream_llm
from prompt import build_context, build_messages
from rag import guidelines, title
from security import DOSE_REFUSAL, has_dosing, is_dose_request, sanitize, suggests_dose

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
    messages, sources = _prepare(question)
    try:
        text = ask_llm(messages)
    except ModelUnavailable as error:
        return _failure_message(error)
    if suggests_dose(text):
        return DOSE_REFUSAL
    return text + sources if text else EMPTY


def stream_answer(question: str) -> Iterator[str]:
    question = question.strip()
    fixed = _fixed_answer(question)
    if fixed:
        yield fixed
        return

    messages, sources = _prepare(question)
    sent = ""
    # One sentence waits for the next: "4" is harmless until "unidades" comes on another line.
    held = ""
    try:
        for sentence in _sentences(stream_llm(messages)):
            if suggests_dose(sent + held + sentence):
                yield _after(sent, DOSE_REFUSAL)
                return
            if held.strip() and sentence.strip():
                yield held
                sent += held
                held = ""
            held += sentence
    except ModelUnavailable as error:
        if held:
            yield held
        yield _after(sent + held, _failure_message(error))
        return
    if held:
        yield held
    if not (sent + held).strip():
        yield EMPTY
    elif sources:
        yield sources


def _fixed_answer(question: str) -> str | None:
    if len(question) > MAX_CHARS:
        return TOO_LONG
    if is_dose_request(question):
        return DOSE_REFUSAL
    return None


def _prepare(question: str) -> tuple[list[dict], str]:
    """The messages for the model, and the list of documents to add to its answer."""
    question = sanitize(question)
    # Some documents have dosing examples, which the model must not repeat.
    found = [doc for doc in guidelines().search(question) if not has_dosing(doc["text"])]
    context = build_context([(title(doc), doc["text"]) for doc in found])
    titles = dict.fromkeys(title(doc) for doc in found)
    sources = "\n\n**Trechos consultados**\n" + "\n".join(f"- {name}" for name in titles)
    return build_messages(question, context), sources if found else ""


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
