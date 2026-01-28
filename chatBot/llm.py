import os
from dotenv import load_dotenv
from groq import Groq

load_dotenv()

client = Groq(api_key=os.getenv("GROQ_API_KEY"))

MODEL_NAME = "llama-3.1-8b-instant"

def ask_llm(question: str) -> str:
    response = client.chat.completions.create(
        model=MODEL_NAME,
        messages=[
            {
                "role": "system",
                "content": (
                    "Você é um assistente educacional especializado em diabetes. "
                    "Não faça diagnóstico médico. "
                    "Não solicite dados pessoais. "
                    "Use linguagem simples e clara."
                )
            },
            {"role": "user", "content": question}
        ],
        max_tokens=1024,
        temperature=0.3,
    )

    return response.choices[0].message.content.strip()

def stream_llm(question: str):
    stream = client.chat.completions.create(
        model="llama-3.1-8b-instant",
        messages=[
            {"role": "system", "content": "Você é um assistente sobre diabetes."},
            {"role": "user", "content": question},
        ],
        temperature=0.4,
        max_tokens=2048,
        stream=True,
    )

    for chunk in stream:
        delta = chunk.choices[0].delta
        if delta and delta.content:
            yield delta.content
