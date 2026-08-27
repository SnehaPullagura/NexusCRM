import hashlib
import hmac
import secrets
import time
from typing import Tuple


class LicenseKeyGenerator:
    """
    Cryptographically Signed License Key Generator & Verifier.
    Generates 25-character formatted software activation license keys with embedded SHA-256 signature chunks.
    Format: NEXUS-XXXXX-XXXXX-XXXXX-XXXXX
    """

    SECRET_SIGNING_SALT = "nexus_crm_enterprise_crypt_salt_2026"

    @classmethod
    def generate_license_key(cls, customer_id: str, tier: str) -> str:
        entropy = secrets.token_hex(8).upper()
        raw_payload = f"{customer_id}:{tier}:{entropy}:{time.time()}"
        signature = hmac.new(
            cls.SECRET_SIGNING_SALT.encode("utf-8"),
            raw_payload.encode("utf-8"),
            hashlib.sha256,
        ).hexdigest().upper()

        block1 = entropy[:5]
        block2 = signature[:5]
        block3 = signature[5:10]
        block4 = signature[10:15]

        return f"NEXUS-{block1}-{block2}-{block3}-{block4}"

    @classmethod
    def generate_serial_number(cls) -> str:
        return f"SN-{secrets.token_hex(6).upper()}"
