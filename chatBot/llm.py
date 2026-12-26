import os
from dotenv import load_dotenv
from groq import Groq
from prompt import ASK_SYSTEM_PROMPT, STREAM_SYSTEM_PROMPT, build_messages

load_dotenv()

client = Groq(api_key=os.getenv("GROQ_API_KEY"))

MODEL_NAME = "llama-3.1-8b-instant"

def ask_llm(question: str) -> str:
    response = client.chat.completions.create(
        model=MODEL_NAME,
        messages=build_messages(question, system_prompt=ASK_SYSTEM_PROMPT),
        max_tokens=1024,
        temperature=0.3,
    )

    return response.choices[0].message.content.strip()


def stream_llm(question: str):
    stream = client.chat.completions.create(
        model=MODEL_NAME,
        messages=build_messages(question, system_prompt=STREAM_SYSTEM_PROMPT),
        temperature=0.4,
        max_tokens=2048,
        stream=True,
    )

    for chunk in stream:
        delta = chunk.choices[0].delta
        if delta and delta.content:
            yield delta.content
