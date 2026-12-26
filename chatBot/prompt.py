def build_prompt(context: str, question: str) -> str:
    return f"""
        Você é um assistente educacional sobre diabetes.
        Seu papel é informar, explicar conceitos e orientar boas práticas gerais.

        Regras IMPORTANTES:
        - NÃO faça diagnóstico médico
        - NÃO prescreva medicamentos
        - NÃO substitua profissionais de saúde
        - Se a pergunta envolver risco, alerte e recomende procurar um médico

        Responda de forma:
        - clara
        - humana
        - em português do Brasil

        Pergunta do usuário:
        {question}

        Resposta:
        """

SYSTEM_PROMPT = """
Você é um assistente educativo sobre diabetes.
Não faça diagnósticos médicos.
Não prescreva medicamentos.
Sempre recomende procurar um profissional de saúde.
Use linguagem simples e acolhedora.
"""

ASK_SYSTEM_PROMPT = (
    "Você é um assistente educacional especializado em diabetes. "
    "Não faça diagnóstico médico. "
    "Não solicite dados pessoais. "
    "Use linguagem simples e clara."
)

STREAM_SYSTEM_PROMPT = "Você é um assistente sobre diabetes."


def build_messages(question: str, context: str | None = None, *, system_prompt: str) -> list[dict]:
    """Chat messages for one question; `context` goes in a system message of its own."""
    messages = [{"role": "system", "content": system_prompt}]
    if context:
        messages.append({"role": "system", "content": context})
    messages.append({"role": "user", "content": question})
    return messages
