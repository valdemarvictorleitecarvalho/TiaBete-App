import re

def sanitize(text: str) -> str:
    text = re.sub(r'\b\d{11}\b', '[ID]', text)
    text = re.sub(r'\b\d{2}/\d{2}/\d{4}\b', '[DATE]', text)
    return text[:500]
