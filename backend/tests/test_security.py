import pytest
from app.core.security import create_access_token, create_refresh_token, decode_token, get_password_hash, verify_password


def test_password_hashing():
    raw_password = "SecretPassword123!"
    hashed = get_password_hash(raw_password)
    assert hashed != raw_password
    assert verify_password(raw_password, hashed) is True
    assert verify_password("WrongPassword", hashed) is False


def test_jwt_token_generation_and_decoding():
    user_id = "usr-12345"
    org_id = "org-67890"
    token = create_access_token(subject=user_id, organization_id=org_id, roles=["Admin"])

    payload = decode_token(token)
    assert payload["sub"] == user_id
    assert payload["org_id"] == org_id
    assert payload["type"] == "access"
    assert "roles" in payload
    assert "Admin" in payload["roles"]


def test_jwt_refresh_token():
    user_id = "usr-12345"
    token = create_refresh_token(subject=user_id)
    payload = decode_token(token)
    assert payload["sub"] == user_id
    assert payload["type"] == "refresh"
