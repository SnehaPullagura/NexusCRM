import pytest
from httpx import AsyncClient


@pytest.mark.asyncio
async def test_user_registration_success(client: AsyncClient):
    payload = {
        "email": "sarah.connor@cyberdyne.io",
        "password": "Password123!",
        "first_name": "Sarah",
        "last_name": "Connor",
        "phone_number": "+1-555-0199",
    }
    response = await client.post("/api/v1/auth/register", json=payload)
    assert response.status_code == 201
    data = response.json()
    assert data["success"] is True
    token_data = data["data"]
    assert "access_token" in token_data
    assert "refresh_token" in token_data
    assert token_data["token_type"] == "bearer"
    assert token_data["user"]["email"] == "sarah.connor@cyberdyne.io"
    assert token_data["user"]["first_name"] == "Sarah"
    assert token_data["user"]["full_name"] == "Sarah Connor"


@pytest.mark.asyncio
async def test_user_registration_duplicate_email(client: AsyncClient):
    payload = {
        "email": "duplicate@test.io",
        "password": "Password123!",
        "first_name": "John",
        "last_name": "Doe",
    }
    res1 = await client.post("/api/v1/auth/register", json=payload)
    assert res1.status_code == 201

    # Attempt second registration with same email
    res2 = await client.post("/api/v1/auth/register", json=payload)
    assert res2.status_code == 409
    data = res2.json()
    assert data["success"] is False
    assert data["error"]["code"] == "EMAIL_ALREADY_EXISTS"


@pytest.mark.asyncio
async def test_user_login_flow(client: AsyncClient):
    # 1. Register user
    reg_payload = {
        "email": "alex.murphy@omni.io",
        "password": "RoboCopPassword99!",
        "first_name": "Alex",
        "last_name": "Murphy",
    }
    await client.post("/api/v1/auth/register", json=reg_payload)

    # 2. Test successful login
    login_payload = {
        "email": "alex.murphy@omni.io",
        "password": "RoboCopPassword99!",
    }
    login_res = await client.post("/api/v1/auth/login", json=login_payload)
    assert login_res.status_code == 200
    login_data = login_res.json()["data"]
    assert "access_token" in login_data
    assert login_data["user"]["email"] == "alex.murphy@omni.io"

    # 3. Test wrong password
    bad_login_res = await client.post(
        "/api/v1/auth/login",
        json={"email": "alex.murphy@omni.io", "password": "WrongPassword!"},
    )
    assert bad_login_res.status_code == 401
    assert bad_login_res.json()["error"]["code"] == "AUTHENTICATION_FAILED"

    # 4. Test non-existent user
    unknown_login_res = await client.post(
        "/api/v1/auth/login",
        json={"email": "unknown@omni.io", "password": "AnyPassword123!"},
    )
    assert unknown_login_res.status_code == 401


@pytest.mark.asyncio
async def test_protected_routes_and_profile(client: AsyncClient):
    # Register user
    reg_res = await client.post(
        "/api/v1/auth/register",
        json={
            "email": "elena.rostova@tech.io",
            "password": "StrongPassword123!",
            "first_name": "Elena",
            "last_name": "Rostova",
        },
    )
    token = reg_res.json()["data"]["access_token"]

    # 1. Access /me without auth -> 401
    unauth_res = await client.get("/api/v1/auth/me")
    assert unauth_res.status_code == 401

    # 2. Access /me with auth -> 200
    auth_headers = {"Authorization": f"Bearer {token}"}
    me_res = await client.get("/api/v1/auth/me", headers=auth_headers)
    assert me_res.status_code == 200
    assert me_res.json()["data"]["email"] == "elena.rostova@tech.io"

    # 3. Update profile -> 200
    update_res = await client.put(
        "/api/v1/auth/me",
        headers=auth_headers,
        json={"first_name": "Elena Updated", "phone_number": "+1-800-NEXUS"},
    )
    assert update_res.status_code == 200
    assert update_res.json()["data"]["first_name"] == "Elena Updated"
    assert update_res.json()["data"]["phone_number"] == "+1-800-NEXUS"


@pytest.mark.asyncio
async def test_refresh_token_and_logout_lifecycle(client: AsyncClient):
    # 1. Register
    reg_res = await client.post(
        "/api/v1/auth/register",
        json={
            "email": "token.user@nexuscrm.io",
            "password": "TokenPassword123!",
            "first_name": "Token",
            "last_name": "User",
        },
    )
    refresh_token = reg_res.json()["data"]["refresh_token"]

    # 2. Refresh tokens
    refresh_res = await client.post(
        "/api/v1/auth/refresh",
        json={"refresh_token": refresh_token},
    )
    assert refresh_res.status_code == 200
    new_tokens = refresh_res.json()["data"]
    new_access_token = new_tokens["access_token"]
    new_refresh_token = new_tokens["refresh_token"]

    # 3. Test old refresh token is revoked (rotation)
    old_refresh_res = await client.post(
        "/api/v1/auth/refresh",
        json={"refresh_token": refresh_token},
    )
    assert old_refresh_res.status_code == 401

    # 4. Verify new access token works
    me_res = await client.get(
        "/api/v1/auth/me",
        headers={"Authorization": f"Bearer {new_access_token}"},
    )
    assert me_res.status_code == 200

    # 5. Logout
    logout_res = await client.post(
        "/api/v1/auth/logout",
        json={"refresh_token": new_refresh_token},
    )
    assert logout_res.status_code == 200

    # 6. Verify refreshed token is now revoked
    revoked_res = await client.post(
        "/api/v1/auth/refresh",
        json={"refresh_token": new_refresh_token},
    )
    assert revoked_res.status_code == 401


@pytest.mark.asyncio
async def test_change_password_flow(client: AsyncClient):
    # 1. Register
    reg_res = await client.post(
        "/api/v1/auth/register",
        json={
            "email": "pw.change@nexuscrm.io",
            "password": "OldPassword123!",
            "first_name": "Password",
            "last_name": "Tester",
        },
    )
    access_token = reg_res.json()["data"]["access_token"]
    headers = {"Authorization": f"Bearer {access_token}"}

    # 2. Attempt change password with wrong current password -> 422
    bad_change_res = await client.post(
        "/api/v1/auth/change-password",
        headers=headers,
        json={"current_password": "WrongCurrentPassword", "new_password": "NewSuperPassword123!"},
    )
    assert bad_change_res.status_code == 422

    # 3. Change password with correct current password -> 200
    change_res = await client.post(
        "/api/v1/auth/change-password",
        headers=headers,
        json={"current_password": "OldPassword123!", "new_password": "NewSuperPassword123!"},
    )
    assert change_res.status_code == 200

    # 4. Login with old password -> 401
    old_login = await client.post(
        "/api/v1/auth/login",
        json={"email": "pw.change@nexuscrm.io", "password": "OldPassword123!"},
    )
    assert old_login.status_code == 401

    # 5. Login with new password -> 200
    new_login = await client.post(
        "/api/v1/auth/login",
        json={"email": "pw.change@nexuscrm.io", "password": "NewSuperPassword123!"},
    )
    assert new_login.status_code == 200
