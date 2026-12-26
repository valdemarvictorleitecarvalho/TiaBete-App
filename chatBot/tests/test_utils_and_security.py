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

    assert utils.extract_pdf_text("any.pdf") == "one\ntwo\n"


def test_extract_pdf_text_reads_a_real_blank_pdf(utils, tmp_path):
    writer = PdfWriter()
    writer.add_blank_page(width=100, height=100)
    writer.write(tmp_path / "blank.pdf")

    assert utils.extract_pdf_text(str(tmp_path / "blank.pdf")) == ""


@pytest.mark.parametrize(
    ("length", "expected_lengths"),
    [(0, []), (1, [1]), (520, [520]), (600, [600, 80]), (1500, [600, 600, 460])],
)
def test_chunk_text_default_sizes(utils, length, expected_lengths):
    assert [len(chunk) for chunk in utils.chunk_text("x" * length)] == expected_lengths


def test_chunk_text_overlaps_consecutive_chunks(utils):
    assert utils.chunk_text("abcdefghij", chunk_size=4, overlap=1) == ["abcd", "defg", "ghij", "j"]


@pytest.mark.xfail(strict=True, reason="BUG utils.py:16-19 - last chunk repeats the previous tail")
def test_chunk_text_does_not_emit_a_redundant_tail(utils):
    assert utils.chunk_text("x" * 600) == ["x" * 600]


class SliceLimitedText(str):
    """Fails after many slices, so that an endless loop cannot hang the suite."""

    slices = 0

    def __getitem__(self, key):
        self.slices += 1
        if self.slices > 1000:
            raise RuntimeError("chunk_text never terminates")
        return super().__getitem__(key)


@pytest.mark.xfail(strict=True, reason="BUG utils.py:19 - overlap >= chunk_size loops forever")
def test_chunk_text_rejects_overlap_not_smaller_than_chunk_size(utils):
    with pytest.raises(ValueError):
        utils.chunk_text(SliceLimitedText("abcdef"), chunk_size=3, overlap=3)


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
