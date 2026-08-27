import hashlib
import hmac
import json
import time
from typing import Any, Dict, Tuple


class WebhookDispatcher:
    """
    Cryptographic HMAC-SHA256 Webhook Payload Signer and Delivery Simulator.
    Generates standard X-Nexus-Signature headers to prevent man-in-the-middle tampering.
    """

    @staticmethod
    def sign_payload(payload: Dict[str, Any], secret_token: str) -> Tuple[str, int]:
        timestamp = int(time.time())
        serialized = json.dumps(payload, sort_keys=True)
        sign_string = f"t={timestamp},{serialized}"
        signature = hmac.new(
            secret_token.encode("utf-8"),
            sign_string.encode("utf-8"),
            hashlib.sha256,
        ).hexdigest()

        header_val = f"t={timestamp},v1={signature}"
        return header_val, timestamp

    @staticmethod
    def verify_signature(payload: Dict[str, Any], secret_token: str, header_val: str) -> bool:
        try:
            parts = dict(item.split("=") for item in header_val.split(","))
            timestamp = parts.get("t")
            received_sig = parts.get("v1")

            serialized = json.dumps(payload, sort_keys=True)
            sign_string = f"t={timestamp},{serialized}"
            expected = hmac.new(
                secret_token.encode("utf-8"),
                sign_string.encode("utf-8"),
                hashlib.sha256,
            ).hexdigest()

            return hmac.compare_digest(expected, received_sig or "")
        except Exception:
            return False
