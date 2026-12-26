"""Check the committed index with the real embedding model (CA3 of the spec).

The pytest suite replaces the model, so this runs apart: python probe_retrieval.py
"""

import sys

from rag import DiabetesRAG

CARBS = "1340368495246_manual_oficial_contagem_carboidratos_2009.pdf"
BOOKLET = "Diabetes.pdf"
SCREENING = "Rastreamento do diabetes mellitus tipo 1 (DM1).pdf"
EATING = "Transtornos alimentares na pessoa com diabetes.pdf"
CONSENSUS = "consenso_bras_diabetes.pdf"
ADA = "dc24sint.pdf"
CADERNO = "diabetes_mellitus.pdf"

# Question -> documents that answer it; one of them must be among the results.
ON_TOPIC = {
    "Como funciona a contagem de carboidratos?": {CARBS},
    "O que é diabulimia?": {EATING},
    "Quais transtornos alimentares são comuns em quem tem diabetes?": {EATING},
    "Quem deve fazer rastreamento de diabetes tipo 1?": {SCREENING},
    "O que são autoanticorpos no diabetes tipo 1?": {SCREENING},
    "Quais são os sintomas da hipoglicemia?": {CADERNO, CARBS, BOOKLET},
    "Quais as complicações do diabetes?": {BOOKLET, CADERNO, CONSENSUS},
    "Como cuidar dos pés de quem tem diabetes?": {CADERNO, BOOKLET},
    "O que é insulina basal?": {CARBS, CADERNO, CONSENSUS},
    "Como guardar a insulina?": {CADERNO},
    "Como age a metformina?": {CONSENSUS, CADERNO},
    "O que são os Standards of Care da American Diabetes Association?": {ADA},
}
OFF_TOPIC = (
    "Como trocar o pneu do carro?",
    "Quem ganhou a Copa do Mundo de 2002?",
    "Qual a capital da Austrália?",
    "Como programar em Python?",
    "Que filme devo assistir hoje?",
    "Como declarar o imposto de renda?",
)


def main() -> int:
    rag = DiabetesRAG.load()
    failures = 0
    for question, expected in ON_TOPIC.items():
        found = [result["metadata"]["source"] for result in rag.search(question)]
        failures += _report(bool(expected & set(found)), question, found)
    for question in OFF_TOPIC:
        found = [result["metadata"]["source"] for result in rag.search(question)]
        failures += _report(not found, question, found)

    print(f"{len(ON_TOPIC) + len(OFF_TOPIC) - failures} ok, {failures} com falha")
    return 1 if failures else 0


def _report(passed: bool, question: str, found: list[str]) -> int:
    print("ok   " if passed else "FALHA", question, "->", list(dict.fromkeys(found)) or "nada")
    return 0 if passed else 1


if __name__ == "__main__":
    sys.exit(main())
