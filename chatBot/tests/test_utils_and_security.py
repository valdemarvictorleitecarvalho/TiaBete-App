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
        ("glucose 180 mg/dL", "glucose 180 mg/dL"),
        ("1234567890 and 123456789012", "1234567890 and 123456789012"),
    ],
)
def test_sanitize_redacts(security, raw, clean):
    assert security.sanitize(raw) == clean


def test_sanitize_truncates_to_500_characters_after_redacting(security):
    assert security.sanitize("a" * 600) == "a" * 500
    assert security.sanitize("a" * 495 + " 12345678901") == "a" * 495 + " [ID]"


@pytest.mark.xfail(strict=True, reason="BUG security.py:4 - formatted CPF is not redacted")
def test_sanitize_redacts_formatted_cpf(security):
    assert security.sanitize("CPF 123.456.789-01") == "CPF [ID]"
