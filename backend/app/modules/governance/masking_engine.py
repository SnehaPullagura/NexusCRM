import hashlib
import re
from typing import Any, Dict


class DataMaskingEngine:
    """
    PII Data Redaction, Tokenization & Pseudonymization Engine.
    Enforces privacy masking on sensitive identity properties in logs, exports, and customer journey views.
    """

    @staticmethod
    def mask_email(email: str) -> str:
        if not email or "@" not in email:
            return "***@***.com"
        name, domain = email.split("@", 1)
        if len(name) <= 2:
            masked_name = name[0] + "*"
        else:
            masked_name = name[0] + "*" * (len(name) - 2) + name[-1]
        return f"{masked_name}@{domain}"

    @staticmethod
    def mask_phone(phone: str) -> str:
        digits = re.sub(r"\D", "", phone or "")
        if len(digits) < 4:
            return "***-***-****"
        last4 = digits[-4:]
        return f"***-***-{last4}"

    @staticmethod
    def hash_identifier(val: str, salt: str = "nexus_privacy_salt") -> str:
        h = hashlib.sha256(f"{val}:{salt}".encode("utf-8")).hexdigest()
        return f"ANON_{h[:16].upper()}"

    @classmethod
    def sanitize_customer_record(cls, record: Dict[str, Any]) -> Dict[str, Any]:
        sanitized = dict(record)
        if "email" in sanitized and sanitized["email"]:
            sanitized["email"] = cls.mask_email(sanitized["email"])
        if "phone" in sanitized and sanitized["phone"]:
            sanitized["phone"] = cls.mask_phone(sanitized["phone"])
        if "tax_id" in sanitized:
            sanitized["tax_id"] = "***-**-****"
        return sanitized
