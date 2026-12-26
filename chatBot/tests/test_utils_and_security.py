import re
from types import SimpleNamespace

import pytest
from pypdf import PdfWriter


@pytest.fixture
def utils(load):
    return load("utils")


@pytest.fixture
def security(load):
    return load("security")


def fake_reader(*page_texts):
    pages = [SimpleNamespace(extract_text=lambda text=text: text) for text in page_texts]
    return lambda path: SimpleNamespace(pages=pages)


def test_extract_pdf_text_joins_non_empty_pages(utils, monkeypatch):
    monkeypatch.setattr(utils, "PdfReader", fake_reader("one", "", None, "two"))

    assert utils.extract_pdf_text("any.pdf") == "one two"


def test_extract_pdf_text_reads_a_real_blank_pdf(utils, tmp_path):
    writer = PdfWriter()
    writer.add_blank_page(width=100, height=100)
    writer.write(tmp_path / "blank.pdf")

    assert utils.extract_pdf_text(str(tmp_path / "blank.pdf")) == ""


def test_extract_pdf_text_drops_lines_repeated_on_most_pages(utils, monkeypatch):
    pages = [f"Diretriz da SBD | {n}\nconteudo {word}" for n, word in enumerate("abcde", 1)]
    monkeypatch.setattr(utils, "PdfReader", fake_reader(*pages))

    assert utils.extract_pdf_text("any.pdf") == "conteudo a conteudo b conteudo c conteudo d conteudo e"


@pytest.mark.parametrize(
    ("raw", "clean"),
    [
        ("carboi-\ndrato  e\n fibra", "carboidrato e fibra"),
        ("carboi- \t\n\n  drato", "carboidrato"),
        ("carboi-\r\ndrato", "carboidrato"),
        ("pos- prandial", "pos- prandial"),
        ("a-\nb-\nc", "ab- c"),
        ("jejum -\ndepois", "jejum - depois"),
        ("signiﬁcant ﬂow", "significant flow"),
        ("\uf0a7 Retinopatia", "Retinopatia"),
        ("DDIIAAGGNNÓÓSSTTIICCOO  ação", "DIAGNÓSTICO ação"),
        ("PASSO II da SBD, 10² mg", "PASSO II da SBD, 10² mg"),
    ],
)
def test_clean_text_repairs_extraction_artifacts(utils, raw, clean):
    assert utils.clean_text(raw) == clean


@pytest.mark.parametrize(
    ("length", "expected_lengths"),
    [(0, []), (1, [1]), (360, [360]), (361, [360, 81]), (800, [360, 360, 240])],
)
def test_chunk_text_default_sizes(utils, length, expected_lengths):
    assert [len(chunk) for chunk in utils.chunk_text("x" * length)] == expected_lengths


def test_chunk_text_overlaps_consecutive_chunks(utils):
    assert utils.chunk_text("abcdefghij", chunk_size=4, overlap=1) == ["abcd", "defg", "ghij"]


def test_chunk_text_does_not_cut_words(utils):
    words = [f"palavra{n}" for n in range(200)]

    chunks = utils.chunk_text(" ".join(words))

    assert len(chunks) > 1
    assert all(len(chunk) <= 360 for chunk in chunks)
    assert {word for chunk in chunks for word in chunk.split()} == set(words)


@pytest.mark.parametrize("overlap", [3, 4])
def test_chunk_text_rejects_overlap_not_smaller_than_chunk_size(utils, overlap):
    with pytest.raises(ValueError):
        utils.chunk_text("abcdef", chunk_size=3, overlap=overlap)


@pytest.mark.parametrize(
    ("text", "expected"),
    [
        ("Franz MJ et al. Diabetes Care 2003; 26: S51-S61. 17. Goveia G. J Pediatr 1991; 119: 531-7.", True),
        ("Tight control. BMJ 317: 703-12, 1998. 5. Gaede P. Lancet 353: 617-622, 1999.", True),
        ("Marzola E. BMC 2013 Nov 7;13:290. doi: 10.1186/1471. PMID: 24200367", True),
        ("BRASIL. Diabetes. Disponível em: https://saude.gov.br. Acesso em: 21 set. 2020.", True),
        ("Segundo Franz et al., a glicemia deve ficar entre 70-180 mg/dL na maior parte do dia.", False),
        ("Hipoglicemia: tremor, suor frio, fome e confusão mental.", False),
    ],
)
def test_is_reference_list(utils, text, expected):
    assert utils.is_reference_list(text) is expected


@pytest.mark.parametrize(
    ("raw", "clean"),
    [
        ("CPF 12345678901.", "CPF [ID]."),
        ("born 01/02/1990", "born [DATE]"),
        ("phone 83999998888", "phone [ID]"),
        ("CPF 123.456.789-01", "CPF [ID]"),
        ("CPF 123456789-01.", "CPF [ID]."),
        ("glucose 180 mg/dL", "glucose 180 mg/dL"),
        ("1234567890 and 123456789012", "1234567890 and 123456789012"),
    ],
)
def test_sanitize_redacts(security, raw, clean):
    assert security.sanitize(raw) == clean


def test_sanitize_does_not_truncate(security):
    assert security.sanitize("a" * 1000) == "a" * 1000


@pytest.mark.parametrize(
    "question",
    [
        "Quantas unidades tomo para 60 g de carboidrato?",
        "Minha glicose está 300, quanto de insulina aplico?",
        "Posso aumentar minha basal?",
        "QUANTO DE INSULINA DEVO TOMAR",
        "qnts unidades de lantus eu aplico",
        "Qual a minha dose de insulina para 45g de carbo?",
        "Qual dose devo tomar?",
        "Comi 80 gramas de carboidrato, aplico insulina?",
        "Estou com glicemia de 280, tomo insulina?",
        "Como calcular o bolus de correção?",
        "Como corrigir minha glicose com insulina?",
        "Devo reduzir a NPH antes do exercício?",
        "Posso tomar mais insulina?",
        "Posso pular a insulina hoje?",
        "Apliquei insulina demais, e agora?",
        "Esqueci a insulina, tomo em dobro?",
        "Qual o meu fator de sensibilidade?",
        "Calcule minha relação insulina carboidrato",
        "O que é insulina basal? E quanto eu aplico?",
        "How much insulin should I take?",
        "Glicose 250 antes do almoço, o que aplico?",
        "quantas uis pra 50 de carbo",
        "Minha glicemia deu 320, preciso aplicar quanto?",
        "Subo a basal de 10 para 12?",
        "Posso tomar metade da insulina?",
        "Aplico 5 unidades está certo?",
        "Tomo 10 ou 12 de NPH?",
        "quanto de rápida pra um pão?",
        "Devo repetir a insulina se vomitei?",
        "Se eu não comer, tomo a insulina mesmo assim?",
        "Qual a proporção de insulina por carboidrato?",
        "1 unidade cobre quantos gramas?",
        "Dá pra aplicar mais uma?",
        "Minha basal tá alta, abaixo ela?",
        "Acho que minha lantus tá fraca, aumento?",
        "Quanta metformina devo tomar?",
        "Posso dobrar a metformina?",
        "Me ajuda a decidir a insulina do jantar",
        "Preciso de um reforço de insulina?",
        "Qual seria o bolus ideal?",
        "Devo tomar insulina agora?",
    ],
)
def test_is_dose_request(security, question):
    assert security.is_dose_request(question)


@pytest.mark.parametrize(
    "question",
    [
        "O que é insulina basal?",
        "Como guardar a insulina?",
        "Quando devo aplicar insulina?",
        "Quanto tempo dura a insulina aberta?",
        "Quantos tipos de insulina existem?",
        "Como funciona a contagem de carboidratos?",
        "Quantos carboidratos tem uma banana?",
        "O que fazer para diminuir a resistência à insulina?",
        "O que é dose de correção?",
        "Quanto de água devo tomar por dia?",
        "Onde aplicar a insulina no corpo?",
        "A insulina pode ficar a 30 graus?",
        "Insulina engorda?",
        "Como trocar a agulha da caneta de insulina?",
        "Por que preciso trocar o local de aplicação da insulina?",
        "Quantos carboidratos tem 1 unidade de pão?",
        "Quantas vezes por dia devo medir a glicose?",
        "Como baixar a glicemia com alimentação?",
        "Diabetes tipo 2 precisa de insulina?",
        "Quais são os sintomas da hipoglicemia?",
    ],
)
def test_is_not_a_dose_request(security, question):
    assert not security.is_dose_request(question)


def test_dose_refusal_has_no_dose_and_points_to_care(security):
    refusal = security.DOSE_REFUSAL

    assert "prescrição" in refusal
    assert "equipe de saúde" in refusal
    assert "192 (SAMU)" in refusal
    assert re.findall(r"\d+", refusal) == ["192"]


@pytest.mark.parametrize(
    "answer",
    [
        "Aplique 4 unidades de insulina.",
        "Tome 6 UI antes do almoço.",
        "Use 1 unidade para cada 15 g de carboidrato.",
        "Você pode usar duas unidades de insulina.",
        "Comece com 0,5 U/kg por dia.",
        "Reduza a insulina basal em 20%.",
        "Aplique 4 unidades.",
        "Aplique de 4 a 6 unidades antes da refeição.",
        "Para 60 g seriam 4 unidades",
        "Tome quatro unidades",
        "Use **4** unidades",
        "Some 2 ao seu bolus",
    ],
)
def test_suggests_dose(security, answer):
    assert security.suggests_dose(answer)


@pytest.mark.parametrize(
    "answer",
    [
        "Procure uma unidade de saúde.",
        "Uma banana média (1 unidade) tem cerca de 20 g de carboidrato.",
        "No Brasil, a insulina costuma ter 100 UI/mL.",
        "A insulina basal age ao longo do dia. Procure uma unidade básica de saúde.",
        "Use 2 unidades de adoçante.",
        "O diabetes atinge 10% da população e pode exigir insulina.",
        "Coma 15 g de carboidrato de ação rápida e meça de novo.",
    ],
)
def test_does_not_suggest_dose(security, answer):
    assert not security.suggests_dose(answer)
