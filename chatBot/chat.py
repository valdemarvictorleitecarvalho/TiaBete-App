from llm import client
from prompt import SYSTEM_PROMPT

def ask(question: str) -> str:
    completion = client.chat.completions.create(
        model="llama3-8b-8192",
        messages=[
            {"role": "system", "content": SYSTEM_PROMPT},
            {"role": "user", "content": question}
        ],
        temperature=0.3,
        max_tokens=300
    )

    return completion.choices[0].message.content
