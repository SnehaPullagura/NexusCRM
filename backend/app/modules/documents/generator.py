import hashlib
import re
from typing import Any, Dict


class DocumentGenerator:
    """
    Template compiler and HTML/PDF artifact renderer.
    Hydrates {{merge_tags}} with context entity variables and produces validated documents.
    """

    @staticmethod
    def render_html_template(template_html: str, merge_data: Dict[str, Any]) -> str:
        rendered = template_html

        # Replace standard {{key}} placeholders
        for key, value in merge_data.items():
            pattern = re.compile(r"{{\s*" + re.escape(str(key)) + r"\s*}}")
            rendered = pattern.sub(str(value), rendered)

        # Clean remaining unmapped tags with fallback dashes
        rendered = re.sub(r"{{\s*[\w_]+\s*}}", "—", rendered)
        return rendered

    @staticmethod
    def compute_sha256(content: str) -> str:
        return hashlib.sha256(content.encode("utf-8")).hexdigest()
