import re
import unicodedata

DOSE_REFUSAL = (
    "Não posso calcular, sugerir nem ajustar dose de insulina ou de outro medicamento. "
    "Siga a prescrição que você já tem e fale com a sua equipe de saúde para saber o que "
    "é certo para você.\n\n"
    "**Se for uma emergência, ligue 192 (SAMU).** Não espere se houver desmaio, convulsão, "
    "confusão mental, dificuldade para respirar ou vômitos que não param, nem se foi "
    "aplicada insulina a mais."
)

# The patterns below run on lowercase text without accents.
INSULIN = (
    r"(?:\bins[uo]lin\w*|\bbasal\b|\bbolus\b|\blantus\b|\bglargina\b|\bnph\b|\bhumalog\b"
    r"|\blispro\b|\bnovorapid\b|\basparte?\b|\btresiba\b|\bdegludeca\b|\btoujeo\b|\bfiasp\b"
    r"|\bapidra\b|\blevemir\b|\bdetemir\b|\bultra ?r?rapida\b|\b(?:de|da|a) rapida\b)"
)
OTHER_MEDICINE = r"\b(?:metformina|glifage|gli(?:benclami|clazi|mepiri)da|remedio|medicamento|comprimido)s?\b"
QUANTITY = r"\b(?:quant[oa]s?|qt[oa]s?|qnt[oa]?s?|how (?:much|many))\b"
CHANGE = (
    r"\b(?:aumentar|diminuir|reduzir|ajustar|corrigir|dobrar|baixar|subir|mudar|alterar|pular"
    r"|parar|suspender|cortar|repetir|diminuo|reduzo|ajusto|corrijo|dobro|pulo|suspendo|repito"
    r"|subo|abaixo|(?<!\bo )aumento|paro|mudo)\b"
)
DOSE_REQUEST = re.compile(
    "|".join(
        (
            QUANTITY + r" (?:de )?(?:unidades|uis?|doses|units)\b",
            r"\b\d+ ?(?:uis?|unidades?(?! de (?!insulin)))\b(?! ?(?:/|por) ?ml)",
            r"\b(?:aplicar|injetar|aplico|injeto)\b.{0,15}(?:" + QUANTITY + r"|\bmais\b)",
            r"\b\d{2,}\b.{0,40}\b(?:aplicar|injetar|aplico|injeto)\b",
            QUANTITY + r" (?:de )?" + OTHER_MEDICINE + r".{0,20}\btom",
            CHANGE + r".{0,15}" + OTHER_MEDICINE,
            QUANTITY + r".{0,30}\b(?:aplic|injet)",
            r"\b(?:qual|que)\b(?: \w+){0,3} (?:dose|dosagem)\b",
            r"\b(?:calcul|qual|meu|minha)\w*\b.{0,30}\b(?:fator de|(?:relacao|razao)\b.{0,12}insulina)",
        )
    )
)
# Any of these together with a mention of insulin.
DOSE_REQUEST_WITH_INSULIN = re.compile(
    "|".join(
        (
            QUANTITY + r"(?! (?:tempo|tipos?|vezes|dias|horas|meses|custa))",
            CHANGE,
            r"\b(?:dose|dosagem|unidades|calcul\w*)\b",
            r"\b(?:mais|menos) " + INSULIN + r"|\bdemais\b|\ba mais\b|\bem dobro\b",
            r"\b(?:metade|proporcao|mesmo assim|reforco|extra|ideal|decid\w*|agora)\b|\b\d+ (?:para|pra|ou) \d+\b",
            r"\b\d+ ?(?:g|gramas?|mg|carbo\w*)\b",
            r"\b(?:glicose|glicemia|acucar)\b.{0,20}\b\d{2,}",
        )
    )
)
DEFINITION = re.compile(r"^\W*(?:o que (?:e|sao|significa)|para que serve|por que)\b")
PERSONAL = re.compile(
    r"\d|" + QUANTITY + r"|\b(?:eu|meu|minha|devo|posso|preciso|tomo|aplico|calcul\w*)\b"
)


def sanitize(text: str) -> str:
    text = re.sub(r"\b\d{3}\.?\d{3}\.?\d{3}-?\d{2}\b", "[ID]", text)
    return re.sub(r"\b\d{2}/\d{2}/\d{4}\b", "[DATE]", text)


def is_dose_request(question: str) -> bool:
    """Whether the question asks for an amount or a change of insulin.

    It knows common wordings only. When in doubt it refuses: a wrong refusal
    costs less than a wrong dose.
    """
    text = _normalize(question)
    if DEFINITION.search(text) and not PERSONAL.search(text):
        return False
    if DOSE_REQUEST.search(text):
        return True
    text = re.sub(r"resistencia (?:a|de) insulina", "", text)
    return bool(re.search(INSULIN, text) and DOSE_REQUEST_WITH_INSULIN.search(text))


NUMBER = r"\b(?:\d+(?:[.,]\d+)?|uma|duas|tres|quatro|cinco|seis|sete|oito|nove|dez|meia)"
DOSE_ALONE = re.compile(
    r"\b\d+(?:[.,]\d+)? ?ui?\b(?! ?(?:/|por) ?ml)"
    r"|\b(?:apli|injet|administr|tom[ea]|use|usar|seria|daria|precisa|calcul)\w*\b.{0,30}?"
    + NUMBER + r" unidades?\b(?! (?:de (?!insulin)|basica))"
    r"|" + NUMBER + r" unidades? (?:para|a) cada\b"
    r"|" + NUMBER + r" unidades? de " + INSULIN
)
DOSE_WITH_INSULIN = re.compile(
    r"\b\d+(?:[.,]\d+)? unidades?\b(?! ?(?:/|por) ?(?:ml|mililitro))"
    r"|\b(?:aument|diminu|reduz|ajust|corrij)\w*\b.*\d ?%"
    r"|\b(?:some|acrescente|adicione|aumente|reduza|diminua)\b.{0,25}\d"
)


def suggests_dose(answer: str) -> bool:
    """Second barrier: whether the model wrote an amount of insulin."""
    return any(
        DOSE_ALONE.search(sentence)
        or (re.search(INSULIN, sentence) and DOSE_WITH_INSULIN.search(sentence))
        for sentence in re.split(r"[.!?]\s|\n", _normalize(answer))
    )


def _normalize(text: str) -> str:
    decomposed = unicodedata.normalize("NFD", text.lower())
    plain = "".join(char for char in decomposed if not unicodedata.combining(char))
    return re.sub(r"[*_]", "", re.sub(r"[^\S\n]+", " ", plain))
