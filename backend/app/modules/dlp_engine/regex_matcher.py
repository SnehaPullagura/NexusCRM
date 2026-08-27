import hashlib
import re
from typing import List, Tuple
from app.modules.dlp_engine.models import MaskingStrategy


STANDARD_DLP_PATTERNS = [
    {
        "name": "PCI-DSS Credit Card Number (Visa/MC/Amex)",
        "pattern": r"\b(?:4[0-9]{12}(?:[0-9]{3})?|5[1-5][0-9]{14}|3[47][0-9]{13})\b",
        "category": "FINANCIAL",
        "strategy": MaskingStrategy.PARTIAL_MASK,
    },
    {
        "name": "US Social Security Number (SSN)",
        "pattern": r"\b\d{3}-\d{2}-\d{4}\b",
        "category": "PII",
        "strategy": MaskingStrategy.REDACT_FULL,
    },
    {
        "name": "Customer Email Address",
        "pattern": r"\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b",
        "category": "PII",
        "strategy": MaskingStrategy.PARTIAL_MASK,
    },
    {
        "name": "JWT Bearer Token / API Secret Key",
        "pattern": r"Bearer\s+[A-Za-z0-9-_=]+\.[A-Za-z0-9-_=]+\.?[A-Za-z0-9-_.+/=]*",
        "category": "AUTH_TOKENS",
        "strategy": MaskingStrategy.REDACT_FULL,
    },
]


class DLPMatcher:
    @classmethod
    def apply_redaction(cls, raw_text: str) -> Tuple[str, int, List[str]]:
        redacted = raw_text
        matches_found = 0
        matched_rule_names = []

        # 1. Credit Cards
        cc_matches = list(re.finditer(r"\b(?:4[0-9]{12}(?:[0-9]{3})?|5[1-5][0-9]{14}|3[47][0-9]{13})\b", redacted))
        if cc_matches:
            matches_found += len(cc_matches)
            matched_rule_names.append("PCI-DSS Credit Card")
            for m in cc_matches:
                val = m.group()
                masked = f"****-****-****-{val[-4:]}"
                redacted = redacted.replace(val, masked)

        # 2. SSN
        ssn_matches = list(re.finditer(r"\b\d{3}-\d{2}-\d{4}\b", redacted))
        if ssn_matches:
            matches_found += len(ssn_matches)
            matched_rule_names.append("US SSN (Redacted)")
            for m in ssn_matches:
                val = m.group()
                redacted = redacted.replace(val, "[REDACTED_SSN]")

        # 3. Emails
        email_matches = list(re.finditer(r"\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b", redacted))
        if email_matches:
            matches_found += len(email_matches)
            matched_rule_names.append("PII Email Masking")
            for m in email_matches:
                val = m.group()
                parts = val.split("@")
                masked = f"{parts[0][0]}***@{parts[1]}"
                redacted = redacted.replace(val, masked)

        return redacted, matches_found, matched_rule_names
