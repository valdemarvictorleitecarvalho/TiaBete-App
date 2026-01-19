import torch
from model import load_model
from rag import DiabetesRAG
from prompt import build_prompt

tokenizer, model = load_model()
rag = DiabetesRAG()

# Base inicial de conhecimento
rag.add_document(
    "Diabetes é uma condição crônica caracterizada por níveis elevados de glicose no sangue."
)

rag.add_document(
    "Hipoglicemia ocorre quando a glicemia fica abaixo de 70 mg/dL, podendo causar tontura, suor frio e confusão."
)

rag.add_document(
    "O tratamento do diabetes pode envolver alimentação adequada, atividade física, medicamentos e insulina."
)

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
