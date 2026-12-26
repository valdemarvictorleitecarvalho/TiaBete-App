import pytest


@pytest.fixture
def prompt(load):
    return load("prompt")


def test_system_prompt_safety_rules(prompt):
    for rule in (
        "Não faça diagnóstico",
        "Não prescreva",
        "Não calcule, sugira nem ajuste dose de insulina",
        "mesmo que",
        "Não peça dados pessoais",
        "profissional de saúde",
        "linguagem simples",
        "192 (SAMU)",
    ):
        assert rule in prompt.SYSTEM_PROMPT


@pytest.mark.parametrize("context", [None, ""])
def test_build_messages_without_context(prompt, context):
    assert prompt.build_messages("q", context) == [
        {"role": "system", "content": prompt.SYSTEM_PROMPT},
        {"role": "user", "content": "q"},
    ]


def test_build_messages_sends_context_apart_from_rules_and_question(prompt):
    rules, context, question = prompt.build_messages("q", "guideline")

    assert rules == {"role": "system", "content": prompt.SYSTEM_PROMPT}
    assert "guideline" in context["content"]
    assert question == {"role": "user", "content": "q"}
