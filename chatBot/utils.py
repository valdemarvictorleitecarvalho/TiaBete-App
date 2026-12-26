import re
from collections import Counter

from pypdf import PdfReader

# Marks of a bibliography entry: page ranges, "2003; 26", DOI, PMID, access dates.
CITATION_MARKS = re.compile(
    r"[:;,]\s*S?\d+\s*[-–]\s*S?\d+[.,;\s]"
    r"|\b(?:19|20)\d{2}\b[^.;]{0,8};\s*\d+"
    r"|\bdoi\b|\bPMC?ID\b|\bet al\b|Acesso em|Disponível em",
    re.IGNORECASE,
)
# Fake bold: some PDFs draw each letter twice ("DDIIAABBEETTEESS").
DOUBLED_WORD = re.compile(r"\b(?:([A-ZÀ-Ý])\1){3,}\b")


def extract_pdf_text(path: str) -> str:
    pages = [page.extract_text() or "" for page in PdfReader(path).pages]
    repeated = _repeated_lines(pages)
    lines = [
        line for page in pages for line in page.splitlines() if _without_digits(line) not in repeated
    ]
    return clean_text("\n".join(lines))


def _without_digits(line: str) -> str:
    return re.sub(r"\d+", "", line).strip()


def _repeated_lines(pages: list[str]) -> set[str]:
    """Running headers and footers, which only differ in the page number."""
    counts = Counter(
        line for page in pages for line in {_without_digits(line) for line in page.splitlines()}
    )
    return {line for line, count in counts.items() if line and count >= max(4, len(pages) / 3)}


def clean_text(text: str) -> str:
    text = text.replace("ﬁ", "fi").replace("ﬂ", "fl")
    text = re.sub(r"[\ue000-\uf8ff]", " ", text)  # bullets from symbol fonts
    text = re.sub(r"(\w)-[^\S\n]*\n\s*(\w)", r"\1\2", text)
    text = DOUBLED_WORD.sub(lambda match: match.group()[::2], text)
    return re.sub(r"\s+", " ", text).strip()


def is_reference_list(text: str) -> bool:
    return len(CITATION_MARKS.findall(text)) >= 2


def chunk_text(text: str, chunk_size: int = 360, overlap: int = 80) -> list[str]:
    """Split on spaces when possible.

    The default size fits the 128 tokens that the embedding model reads; the
    rest of a longer chunk would never be searchable.
    """
    if not 0 <= overlap < chunk_size:
        raise ValueError("overlap must be smaller than chunk_size")

    chunks = []
    start = 0
    while start < len(text):
        end = start + chunk_size
        if end < len(text):
            space = text.rfind(" ", start + overlap + 1, end + 1)
            end = space if space != -1 else end
        chunks.append(text[start:end].strip())
        if end >= len(text):
            break
        next_start = end - overlap
        space = text.find(" ", next_start, end)
        start = space + 1 if space != -1 else next_start
    return chunks
