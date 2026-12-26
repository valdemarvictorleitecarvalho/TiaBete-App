import pytest

from conftest import completion


@pytest.fixture
def chat(load):
    return load("chat")


@pytest.fixture
def prompt(load):
    return load("prompt")


def test_ask_request_and_unstripped_answer(chat, prompt):
    completions = chat.client.chat.completions
    completions.response = completion("  answer  ")

    assert chat.ask("question?") == "  answer  "
    assert completions.calls == [
        {
            "model": "llama3-8b-8192",
            "messages": [
                {"role": "system", "content": prompt.SYSTEM_PROMPT},
                {"role": "user", "content": "question?"},
            ],
            "temperature": 0.3,
            "max_tokens": 300,
        }
    ]


@pytest.mark.xfail(strict=True, reason="BUG chat.py:6 - hardcodes an older model than llm.MODEL_NAME")
def test_ask_uses_the_configured_model(chat, load):
    chat.ask("q")

    assert chat.client.chat.completions.calls[0]["model"] == load("llm").MODEL_NAME


def test_system_prompt_safety_rules(prompt):
    for rule in (
        "diabetes",
        "Não faça diagnósticos médicos.",
        "Não prescreva medicamentos.",
        "profissional de saúde",
    ):
        assert rule in prompt.SYSTEM_PROMPT


def test_build_prompt_embeds_question_and_rules(prompt):
    result = prompt.build_prompt("some context", "Posso comer {doce}?")

    assert "Pergunta do usuário:\n        Posso comer {doce}?\n" in result
    assert "NÃO faça diagnóstico médico" in result
    assert "NÃO prescreva medicamentos" in result
    assert result.rstrip().endswith("Resposta:")


@pytest.mark.xfail(strict=True, reason="BUG prompt.py:1-23 - build_prompt ignores its context")
def test_build_prompt_includes_context(prompt):
    assert "retrieved guideline text" in prompt.build_prompt("retrieved guideline text", "q")


@pytest.mark.parametrize("context", [None, ""])
def test_build_messages_without_context(prompt, context):
    assert prompt.build_messages("q", context, system_prompt="rules") == [
        {"role": "system", "content": "rules"},
        {"role": "user", "content": "q"},
    ]


def test_build_messages_sends_context_apart_from_rules_and_question(prompt):
    assert prompt.build_messages("q", "guideline", system_prompt="rules") == [
        {"role": "system", "content": "rules"},
        {"role": "system", "content": "guideline"},
        {"role": "user", "content": "q"},
    ]
