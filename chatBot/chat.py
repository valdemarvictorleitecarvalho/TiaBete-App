import torch
from model import load_model
from rag import DiabetesRAG
from prompt import build_prompt

tokenizer, model = load_model()
rag = DiabetesRAG()

def ask(question: str) -> str:
    context = rag.search(question)

    prompt = build_prompt(context, question)

    inputs = tokenizer(prompt, return_tensors="pt").to(model.device)

    with torch.no_grad():
        output = model.generate(
            **inputs,
            max_new_tokens=256,
            temperature=0.4,
            do_sample=True,
        )

    return tokenizer.decode(output[0], skip_special_tokens=True)
