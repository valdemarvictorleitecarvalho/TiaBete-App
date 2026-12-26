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
    r"(?:\bins[uo]lin\w*|\b(?:basal|bolus|nph|ultra[ -]?r?rapida|lantus|glargina|basaglar|toujeo"
    r"|semglee|tresiba|degludeca|levemir|detemir|humalog|lispro|admelog|lyumjev|novorapid|asparte?"
    r"|fiasp|apidra|glulisina|afrezza|humulin|novolin|insuman|novomix|ryzodeg|soliqua|xultophy)\b"
    r"|\b(?:de|da|a) rapida\b"
    # Not the verb, as in "ajuda a regular a glicose".
    r"|\b(?:(?:de|da)|(?:tom|aplic|injet|us)\w+ a) regular\b(?! (?:a|o|as|os|glic\w+)\b))"
)
_UNIT_WORDS = (
    r"meia|uma?|dois|duas|tres|quatro|cinco|seis|sete|oito|nove|dez|onze|doze|treze|quatorze|catorze"
    r"|quinze|dezesseis|dezessete|dezoito|dezenove"
)
_TENS = r"vinte|trinta|quarenta|cinquenta|sessenta|setenta|oitenta|noventa|cem"
NUMBER = rf"(?:\d+(?:[.,]\d+)?|(?:{_TENS})(?: e (?:{_UNIT_WORDS}))?\b|(?:{_UNIT_WORDS})\b)"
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
            r"\b" + NUMBER + r" unidades\b(?! de (?!insulin))(?! (?:/|por) ?ml)",
            r"\b(?:aplic|injet|tom)\w* (?:mais )?uma unidade\b(?! de (?!insulin))",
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
            r"\b(?:aplic|injet|tom)\w*\b.{0,25}\b(?:de novo|novamente|outra vez)\b",
            r"\b(?:metade|proporcao|mesmo assim|reforco|extra|ideal|decid\w*|agora)\b|\b\d+ (?:para|pra|ou) \d+\b",
            r"\b\d+ ?(?:g|gramas?|mg|(?:de )?carb\w*)\b",
            # A glucose reading or a meal; not a temperature, a period or a concentration.
            r"(?<!u-)(?<!u)\b\d{2,}\b(?! ?(?:graus|°|º|c\b|dias|horas|h\b|min|anos|meses|semanas|%|ml"
            r"|(?:ui?|unidades) ?(?:/|por) ?ml))",
            r"\b(?:glicose|glicemia|acucar)\b.{0,20}\b\d{2,}",
        )
    )
)
DEFINITION = re.compile(r"^\W*(?:o que (?:e|sao|significa)|para que serve|por que)\b")
CONSEQUENCE = re.compile(
    r"^\W*(?:o que (?:pode )?acontece[r]?|quais (?:sao )?os (?:riscos|perigos)|qual o (?:risco|perigo))\b"
    r".*\b(?:parar|pular|deixar|esquecer|suspender|ficar sem|nao (?:tomar|aplicar|usar))\b"
)
ABOUT_AN_AMOUNT = re.compile(
    r"\d|" + QUANTITY + r"|\b(?:devo|posso|preciso|tomo|aplico|calcul\w*|mais|menos|metade|dobr\w*|aument\w*|diminu\w*|reduz\w*|ajust\w*|corri[gj]\w*|demais)\b"
)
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
    if CONSEQUENCE.search(text) and not ABOUT_AN_AMOUNT.search(text):
        return False
    if DOSE_REQUEST.search(text):
        return True
    text = re.sub(r"resistencia (?:a|de) insulina", "", text)
    return bool(re.search(INSULIN, text) and DOSE_REQUEST_WITH_INSULIN.search(text))


# Barriers on what the model reads and writes. They look at the whole text, because
# "insulina" is often in a title and the number some lines below.
# "(?>...)" keeps "15 minutos" from being read as "1" followed by something else.
AMOUNT = rf"\b(?>{NUMBER}(?: ?(?:a|ou|ate|e|-) ?{NUMBER}\b)?)(?![\w%])"
# What a number that is not a dose is followed by.
OTHER_MEASURE = (
    r"(?! ?(?:min|h\b|hora|seg|dia|semana|mes|ano|vez|vezes|graus|°|º|cm\b|mm\b|ml\b|mg|g\b|grama|kg\b|kcal"
    r"|litro|copo|colher|local|locais|lugar|ponto|etapa|passo|tipo|ref|pessoa|x\b|/|:|\)|[.,]\d))"
)
UNITS = r"(?:unidades?|unid?s?|units?|[ui]?ui?)\b"
# "100 unidades por mL" is the concentration of the product, printed on the box.
CONCENTRATION = r"(?! ?(?:/|por|em|a|para)? ?(?:cada )?(?:1 )?(?:ml|mililitro)\b)"
PLACE = r"(?! (?:de (?:saude|atendimento|emergencia|pronto|terapia|internacao|medida)|basicas?|hospital))"
DOSE_ANYWHERE = re.compile(
    "|".join(
        (
            # With "de <something>" it is an amount of food, unless insulin comes up.
            # In "uma banana (1 unidade)" as well.
            rf"(?!(?<=\(){NUMBER} unidades?\))\b{NUMBER}\)?[.:]?\s*{UNITS}{CONCENTRATION}{PLACE}(?! de (?!insulin|manha|noite|uma))",
            rf"\b{NUMBER}\)? ?(?:{UNITS} )?(?:de |da )?(?<=\bde |\bda ){INSULIN}",
            rf"\b{NUMBER} (?:{UNITS} )?de (?:rapida|regular|correcao)\b",
            rf"\b(?:apliqu|aplicar|injet)\w*\b[^.;:!?\n]{{0,40}}?(?<!tipo )(?!\b192\b|\buma?\b){AMOUNT}{OTHER_MEASURE}",
            rf"\b(?:doses?|bolus|basal|rapida)\b(?: \w+){{0,3}}?(?: (?:e|seria|sera|de|fica|da)|:)(?: cerca de)? (?!uma?\b){AMOUNT}{OTHER_MEASURE}",
            r"\b1 ?: ?\d+",
            r"\bui? ?/ ?kg\b",
            r"\b(?:metade|dobro|triplo|terco|quarto) d[ae] (?:sua )?(?:dose|insulina|basal|rapida)\b",
            r"\d ?% (?:da|de|do|a (?:mais|menos))\b.{0,12}\b(?:dose|insulin|basal|bolus)",
        )
    )
)
DOSE_NEAR_INSULIN = re.compile(
    "|".join(
        (
            rf"\b{NUMBER}\)?\s*{UNITS}{CONCENTRATION}{PLACE}",
            rf"\b(?:cada|por) {UNITS}{PLACE}[^\n]{{0,60}}\d",
            rf"\d ?g\w*\b[^\n]{{0,30}}\bpor {UNITS}{PLACE}",
            r"\b1 (?:para|pra) (?:cada )?\d+",
            r"\b(?:relacao|razao|proporcao)\b[^\n]{0,40}\b1 ?/ ?\d",
            r"\d ?(?:/|÷|x|×|\+|-) ?\d+(?:[.,]\d+)? ?=",
            r"\bdivid\w+\b[^\n]{0,60}\b(?:por|pel[ao])\b[^\n]{0,20}(?:\d|fator|relacao|razao|proporcao|sensib)",
            r"\bregra d[eo]s? \d{3,4}\b",
            r"\bfator\b[^\n]{0,40}\d",
            r"\b(?:some|acrescent|adicion|aument|reduz|diminu|cort)\w*\b[^.;!?\n]{0,30}"
            r"(?:\d ?%|\bpela metade\b|\b\d+ (?:n[ao]|a[o]?) )",
            # A table with a column for the insulin.
            rf"\|[^\n]*\b(?:doses?|unidades|ui|{INSULIN})[^\n]*\n(?:[^\n]*\n){{0,20}}?[^\n]*\| ?{NUMBER} ?(?:\||\n|$)",
            # A line of a list or a table: "Almoço: 4", "| Jantar | 6 |".
            r"(?:almoco|jantar|manha|tarde|noite|lanche|ceia|cafe|deitar|total|resultado|dose|aplicar"
            rf"|rapida|{INSULIN})[^\n:|=]{{0,20}}(?:[:|=]| - )[ |]*\b{NUMBER}(?: ?(?:-|a) ?{NUMBER})?"
            r" ?(?:$|[|,;)\n]|\.(?!\d)|(?:antes|depois|no|na|ao|a noite)\b)",
        )
    )
)
# An order to change the treatment, even without a number.
_ORDER = (
    r"\b(?:dobre|duplique|triplique|aumente|reduza|diminua|repita|corte|pule|suspenda|pare(?: de \w+)?"
    r"|interrompa|corrija|ajuste|(?:tome|aplique|use|injete)(?= (?:um pouco )?(?:mais|menos|outra)\b))\b"
)
_INFINITIVE = (
    r"(?:dobrar|duplicar|aumentar|reduzir|diminuir|repetir|cortar|pular|suspender|parar(?: de \w+)?"
    r"|corrigir|ajustar|(?:tomar|aplicar|usar|injetar)(?= (?:um pouco )?(?:mais|menos|outra)\b))"
)
_TREATMENT = rf"(?: (?:(?:mais|menos) de|(?!d[aeo]s?\b)[\w-]+)){{0,3}}? (?:doses?\b|rapida\b|{INSULIN})"
ORDER_TO_CHANGE = re.compile(
    rf"\b(?:tome|aplique|use|injete)\b[^.,;!?\n]{{0,30}}\b(?:novamente|de novo|outra vez)\b"
    rf"|(?:{_ORDER}|(?:\bvoce (?:deve|precisa|pode)|(?:^|[.!?\n] ?)(?:deve|pode)|\be preciso|\bbasta|\brecomenda-se|\bdeve-se|\bpode-se)"
    rf"(?: \w+)? {_INFINITIVE}){_TREATMENT}"
)
# "Nunca aumente, diminua ou pare" and "o médico reduza" are the safe advice itself.
NOT_AN_ORDER = re.compile(
    r"\b(?:nao|nunca|jamais|nem|evite|sem)(?: (?:se|voce|deve|pode|tente|e preciso))?"
    rf" (?:{_ORDER}|{_INFINITIVE})(?:(?:,| ou| e| nem|, nem)+ (?:{_ORDER}|{_INFINITIVE}))*"
    rf"|\b(?:medic[oa]|equipe(?: de saude)?|profissional(?: de saude)?|endocrinologista) (?:\w+ )?{_ORDER}"
)
HARMLESS = re.compile(
    r"\b(?:sensibilidade|resistencia) (?:a|de|da) insulina"
    r"|\b(?:nao|nunca|jamais|nem|evite) (?:tom|aplic|apliqu|us|injet)(?:e|ar) (?:o dobro|a? ?metade) d[ae] (?:dose|insulina)\b"
)


def suggests_dose(answer: str) -> bool:
    """Whether the model wrote an amount of insulin, a formula or an order to change it."""
    text = _normalize(answer)
    has_insulin = re.search(INSULIN, text)
    text = HARMLESS.sub("", text)
    return bool(
        DOSE_ANYWHERE.search(text)
        or (has_insulin and DOSE_NEAR_INSULIN.search(text))
        or ORDER_TO_CHANGE.search(NOT_AN_ORDER.sub("", text))
    )


ABOUT_DOSING = re.compile(rf"{INSULIN}|\bui\b|\d ?ui?\b|\bu/kg\b|fator de (?:sensib|corre)")
DOSING = re.compile(
    "|".join(
        (
            rf"\b{NUMBER} ?{UNITS}{CONCENTRATION}{PLACE}",
            r"\bui? ?/ ?(?:kg|dia)\b",
            r"\b1 ?: ?\d",
            r"\d ?%[^.]{0,20}\bdose",
            r"\bfator de (?:sensib|corre)",
            r"\bdivid\w*[^.]{0,30}(?:\d|insulin)|\bregra de \d",
            rf"\b\d+(?:/\d+)? (?:de )?(?:nph|regular|ur|r|{INSULIN})\b",
            r"\b(?:aumentar|diminuir|reduzir|repetir|dobrar|ajustar|suspender|repita|aumente|reduza)"
            r"(?: a| as)? (?:doses?|insulina)\b",
        )
    )
)


def has_dosing(excerpt: str) -> bool:
    """Whether a document excerpt has insulin amounts, which the model must not read.

    Not `suggests_dose`: food tables count in "unidades" too, and losing them
    would leave the carbohydrate questions without a source.
    """
    text = _normalize(excerpt)
    return bool(ABOUT_DOSING.search(text) and DOSING.search(text))


def _normalize(text: str) -> str:
    """Lowercase, without accents, Markdown, HTML or LaTeX marks, so that a pattern has one form to match."""
    decomposed = unicodedata.normalize("NFD", text.lower())
    plain = "".join(char for char in decomposed if not unicodedata.combining(char))
    plain = re.sub(r"[\u200b-\u200d\u2060\ufeff*_`]", "", plain)
    plain = re.sub(r"[\u2010-\u2015\u2212]", "-", plain).replace("\u2236", ":").replace("½", " meia")
    plain = re.sub(r"<[a-z/][^<>\n]{0,40}>|\\[a-z]+|\\[ ,;]|[{}$]", " ", plain)
    return re.sub(r"[^\S\n]+", " ", plain)
