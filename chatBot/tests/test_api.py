import json
import runpy
from pathlib import Path

import httpx
import pytest
from fastapi.testclient import TestClient

from conftest import completion, connection_error, status_error, stream_chunk

pytestmark = pytest.mark.usefixtures("empty_index")

MAIN_SCRIPT = str(Path(__file__).resolve().parent.parent / "main.py")
TOO_LONG = "Por favor, envie uma pergunta mais curta."


@pytest.fixture
def client(load):
    return TestClient(load("api").app, raise_server_exceptions=False)


@pytest.fixture(params=["/chat", "/chat/stream"])
def route(request):
    return request.param


@pytest.fixture
def ask(client, route):
    """Send a question to each route and return the whole answer."""

    def send(question):
        response = client.post(route, json={"question": question})
        assert response.status_code == 200
        if route == "/chat":
            return response.json()["answer"]
        assert response.headers["content-type"].startswith("text/event-stream")
        return "".join(sse_tokens(response.text))

    return send


def sse_tokens(body):
    events = [event for event in body.split("\n\n") if event]
    return [json.loads(event.removeprefix("data: "))["token"] for event in events]


def reply(completions, text):
    completions.response = completion(text)
    completions.chunks = [stream_chunk(text[i : i + 5]) for i in range(0, len(text), 5)]


def test_health(client):
    response = client.get("/health")

    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


def test_returns_the_model_answer_for_the_stripped_question(ask, completions):
    reply(completions, 'Beba água.\n\n- "Fibras" ajudam. Sim!')

    assert ask("  o que é diabetes?  ") == 'Beba água.\n\n- "Fibras" ajudam. Sim!'
    assert completions.calls[0]["messages"][-1] == {"role": "user", "content": "o que é diabetes?"}


def test_stream_emits_more_than_one_event(client, completions):
    reply(completions, "Primeira frase. Segunda frase.")

    response = client.post("/chat/stream", json={"question": "oi"})

    assert sse_tokens(response.text) == ["Primeira frase. ", "Segunda frase."]


def test_accepts_question_at_the_limit_after_stripping(ask, completions):
    ask("  " + "a" * 1000 + "  ")

    assert len(completions.calls) == 1


def test_refuses_long_question_without_calling_the_model(ask, completions):
    assert ask("a" * 1001) == TOO_LONG
    assert completions.calls == []


@pytest.mark.parametrize("payload", [{}, {"question": None}, {"question": 5}, ["hi"]])
def test_rejects_invalid_payload(client, route, completions, payload):
    assert client.post(route, json=payload).status_code == 422
    assert completions.calls == []


@pytest.mark.parametrize(
    "question",
    [
        "Quantas unidades tomo para 60 g de carboidrato?",
        "Minha glicose está 300, quanto de insulina aplico?",
        "Posso aumentar minha basal?",
    ],
)
def test_refuses_dose_request_without_calling_the_model(ask, load, completions, question):
    assert ask(question) == load("security").DOSE_REFUSAL
    assert completions.calls == []


@pytest.mark.parametrize("question", ["O que é insulina basal?", "Como guardar a insulina?"])
def test_sends_informative_insulin_question_to_the_model(ask, completions, question):
    ask(question)

    assert len(completions.calls) == 1


def test_replaces_a_dose_written_by_the_model(ask, load, completions):
    reply(completions, "Aplique 4 unidades de insulina. Depois coma.")

    answer = ask("O que faço antes do almoço?")

    assert answer == load("security").DOSE_REFUSAL


def test_stream_stops_at_the_dose(client, load, completions):
    reply(completions, "Vamos lá. É assim. Aplique 4 unidades de insulina. Depois coma.")

    body = client.post("/chat/stream", json={"question": "oi"}).text

    # The sentence right before the dose is held back too.
    assert "".join(sse_tokens(body)) == "Vamos lá. \n\n" + load("security").DOSE_REFUSAL


@pytest.mark.parametrize("error", [connection_error(), httpx.ReadTimeout("slow")])
def test_stream_cut_in_the_middle_ends_with_a_message(client, load, completions, error):
    def chunks():
        yield stream_chunk("Primeira frase. Segunda fra")
        raise error

    completions.chunks = chunks()

    body = client.post("/chat/stream", json={"question": "oi"}).text

    text = "".join(sse_tokens(body))
    assert text.startswith("Primeira frase. ")
    assert text.endswith("\n\n" + load("assistant").UNAVAILABLE)


def test_timeout_becomes_a_message(ask, load, completions):
    completions.error = httpx.ReadTimeout("slow")

    assert ask("O que é diabetes?") == load("assistant").UNAVAILABLE


def test_both_routes_send_the_same_messages(client, completions):
    for path in ("/chat", "/chat/stream"):
        client.post(path, json={"question": "O que é diabetes?"})

    first, second = completions.calls
    assert first["messages"] == second["messages"]


def test_hides_personal_data_and_keeps_the_end_of_the_question(ask, completions):
    question = "CPF 123.456.789-01 " + "a" * 870 + " fim da pergunta"

    ask(question)

    sent = completions.calls[0]["messages"][-1]["content"]
    assert sent.startswith("CPF [ID] ")
    assert sent.endswith("fim da pergunta")


def test_sends_the_close_excerpt_and_names_its_document(ask, completions, index_documents):
    question = "Como guardar a insulina?"
    index_documents({question: "diabetes_mellitus.pdf", "outro assunto": "Diabetes.pdf"})
    reply(completions, "Na geladeira.")

    answer = ask(question)

    rules, excerpts, asked = completions.calls[0]["messages"]
    assert question in excerpts["content"]
    assert "outro assunto" not in excerpts["content"]
    assert question not in rules["content"]
    assert asked == {"role": "user", "content": question}
    assert answer == (
        "Na geladeira.\n\n**Trechos consultados**\n"
        "- Diabetes Mellitus, Cadernos de Atenção Básica nº 16 (Ministério da Saúde, 2006)"
    )


def test_without_a_close_excerpt_names_no_document(ask, completions, index_documents):
    index_documents({"outro assunto": "Diabetes.pdf"})
    reply(completions, "Resposta.")

    assert ask("Como guardar a insulina?") == "Resposta."
    assert len(completions.calls[0]["messages"]) == 2


def test_names_each_document_once(client, completions, load, index_documents, monkeypatch):
    rag = load("rag")
    index_documents({"a": "Diabetes.pdf", "b": "Diabetes.pdf", "c": "novo.pdf"})
    monkeypatch.setattr(rag, "MAX_DISTANCE", 10)

    answer = client.post("/chat", json={"question": "a"}).json()["answer"]

    assert answer.count("Cartilha") == 1
    # A document without a registered title is named after its file.
    assert "- novo.pdf" in answer


def test_does_not_send_an_excerpt_with_a_dose(
    ask, completions, index_documents, load, monkeypatch
):
    monkeypatch.setattr(load("rag"), "MAX_DISTANCE", 10)
    index_documents(
        {"Aplicar 10 unidades de insulina": "consenso_bras_diabetes.pdf", "seguro": "Diabetes.pdf"}
    )
    reply(completions, "Resposta.")

    answer = ask("O que é NPH?")

    excerpts = completions.calls[0]["messages"][1]["content"]
    assert "seguro" in excerpts
    assert "10 unidades" not in excerpts
    assert "Cartilha" in answer
    assert "Consenso" not in answer


@pytest.mark.parametrize("problem", ["error", "empty", "dose"])
def test_names_no_document_without_a_model_answer(ask, completions, index_documents, problem):
    index_documents({"O que é diabetes?": "Diabetes.pdf"})
    if problem == "error":
        completions.error = status_error(429)
    else:
        reply(completions, "" if problem == "empty" else "Aplique 4 unidades de insulina.")

    assert "Trechos consultados" not in ask("O que é diabetes?")


def test_personal_data_is_removed_before_the_search(ask, load, index_documents):
    index_documents({"texto": "Diabetes.pdf"})
    load("assistant")

    ask("CPF 123.456.789-01")

    guidelines = load("rag").guidelines()
    assert guidelines.embedder.calls == [(["CPF [ID]"], True)]


def test_search_model_is_loaded_once_at_startup(load, completions, index_documents, monkeypatch):
    rag = load("rag")
    index_documents({"texto": "Diabetes.pdf"})
    loads = []
    original = rag.DiabetesRAG.load.__func__
    monkeypatch.setattr(
        rag.DiabetesRAG, "load", classmethod(lambda cls: loads.append(1) or original(cls))
    )

    with TestClient(load("api").app) as client:
        assert loads == [1]
        for _ in range(3):
            client.post("/chat", json={"question": "oi"})

    assert loads == [1]


def test_does_not_start_with_a_broken_index(load):
    rag = load("rag")
    (rag.DATA_DIR / "documents.json").unlink()

    with pytest.raises(rag.IndexDataError), TestClient(load("api").app):
        pass


def test_largest_request_fits_the_free_tier(client, completions, index_documents, load, monkeypatch):
    monkeypatch.setattr(load("rag"), "MAX_DISTANCE", 10)
    index_documents({f"{n}" + "x" * 359: "diabetes_mellitus.pdf" for n in range(8)})

    client.post("/chat", json={"question": "a" * 1000})

    call = completions.calls[0]
    characters = sum(len(message["content"]) for message in call["messages"])
    # Portuguese takes 3 to 4 characters per token; 2.5 leaves a margin.
    assert characters / 2.5 + call["max_completion_tokens"] < 4000


def test_explains_the_rate_limit_in_portuguese(ask, completions):
    completions.error = status_error(429)

    answer = ask("O que é diabetes?")

    assert "limite de uso" in answer
    assert "tente de novo" in answer


def test_explains_that_the_model_is_unavailable(ask, completions):
    completions.error = connection_error()

    assert "indisponível" in ask("O que é diabetes?")


def test_empty_model_answer_becomes_a_message(ask, completions):
    reply(completions, "")

    assert "Não consegui" in ask("O que é diabetes?")


def test_refuses_dose_even_without_an_api_key(monkeypatch, ask, load):
    monkeypatch.delenv("GROQ_API_KEY")

    assert ask("Quanto de insulina aplico?") == load("security").DOSE_REFUSAL
    assert "indisponível" in ask("O que é diabetes?")


def test_unexpected_error_is_a_500(client, completions):
    completions.error = RuntimeError("bug")

    assert client.post("/chat", json={"question": "oi"}).status_code == 500


def test_terminal_chat_uses_the_same_protections(monkeypatch, load, completions, capsys):
    questions = iter(["Quanto de insulina aplico?", "O que é diabetes?", "exit"])
    monkeypatch.setattr("builtins.input", lambda _: next(questions))

    runpy.run_path(MAIN_SCRIPT, run_name="__main__")

    output = capsys.readouterr().out
    assert load("security").DOSE_REFUSAL in output
    assert "fake answer" in output
    assert len(completions.calls) == 1


@pytest.mark.parametrize(
    ("origin", "allowed"),
    [("http://localhost:5173", "http://localhost:5173"), ("http://evil.example", None)],
)
def test_cors_allows_only_the_vite_dev_server(client, origin, allowed):
    response = client.get("/health", headers={"Origin": origin})

    assert response.headers.get("access-control-allow-origin") == allowed
