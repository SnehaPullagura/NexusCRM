import pytest
from httpx import AsyncClient


async def create_test_user(client: AsyncClient, email: str, name: str) -> str:
    """Helper to register a user and return access token."""
    res = await client.post(
        "/api/v1/auth/register",
        json={
            "email": email,
            "password": "Password123!",
            "first_name": name,
            "last_name": "Test",
        },
    )
    return res.json()["data"]["access_token"]


@pytest.mark.asyncio
async def test_organization_creation_and_membership(client: AsyncClient):
    token = await create_test_user(client, "org.creator@nexuscrm.io", "Creator")
    headers = {"Authorization": f"Bearer {token}"}

    # 1. Create Organization
    create_payload = {
        "name": "Wayne Enterprises",
        "currency": "USD",
        "timezone": "America/New_York",
    }
    create_res = await client.post("/api/v1/organizations", headers=headers, json=create_payload)
    assert create_res.status_code == 201
    org_data = create_res.json()["data"]
    org_id = org_data["id"]
    assert org_data["name"] == "Wayne Enterprises"
    assert org_data["slug"] == "wayne-enterprises"
    assert org_data["current_user_role"] == "Owner"
    assert "customer:read" in org_data["current_user_permissions"]
    assert "settings:manage" in org_data["current_user_permissions"]

    # 2. List user's organizations
    list_res = await client.get("/api/v1/organizations", headers=headers)
    assert list_res.status_code == 200
    orgs = list_res.json()["data"]
    assert len(orgs) == 1
    assert orgs[0]["id"] == org_id

    # 3. Get organization details
    get_res = await client.get(f"/api/v1/organizations/{org_id}", headers=headers)
    assert get_res.status_code == 200
    assert get_res.json()["data"]["members_count"] == 1


@pytest.mark.asyncio
async def test_member_invitation_and_acceptance(client: AsyncClient):
    owner_token = await create_test_user(client, "bruce.wayne@wayne.io", "Bruce")
    owner_headers = {"Authorization": f"Bearer {owner_token}"}

    # 1. Owner creates organization
    org_res = await client.post(
        "/api/v1/organizations",
        headers=owner_headers,
        json={"name": "Gotham Securities"},
    )
    org_id = org_res.json()["data"]["id"]

    # 2. Get Sales Representative role ID
    roles_res = await client.get(f"/api/v1/organizations/{org_id}/roles", headers=owner_headers)
    assert roles_res.status_code == 200
    roles = roles_res.json()["data"]
    sales_role = next(r for r in roles if r["name"] == "Sales Representative")

    # 3. Invite Lucius Fox
    invite_res = await client.post(
        f"/api/v1/organizations/{org_id}/invitations",
        headers=owner_headers,
        json={"email": "lucius.fox@wayne.io", "role_id": sales_role["id"]},
    )
    assert invite_res.status_code == 201
    invite_data = invite_res.json()["data"]
    token = invite_data["invitation_token"]

    # 4. Lucius registers account
    lucius_token = await create_test_user(client, "lucius.fox@wayne.io", "Lucius")
    lucius_headers = {"Authorization": f"Bearer {lucius_token}"}

    # 5. Lucius accepts invitation
    accept_res = await client.post(
        "/api/v1/organizations/invitations/accept",
        headers=lucius_headers,
        json={"invitation_token": token},
    )
    assert accept_res.status_code == 200
    member_data = accept_res.json()["data"]
    assert member_data["organization_id"] == org_id
    assert member_data["role"]["name"] == "Sales Representative"

    # 6. Verify Lucius sees Gotham Securities in his organizations
    lucius_orgs_res = await client.get("/api/v1/organizations", headers=lucius_headers)
    assert lucius_orgs_res.status_code == 200
    assert len(lucius_orgs_res.json()["data"]) == 1

    # 7. Verify organization now has 2 members
    members_res = await client.get(f"/api/v1/organizations/{org_id}/members", headers=owner_headers)
    assert len(members_res.json()["data"]) == 2


@pytest.mark.asyncio
async def test_member_role_update_and_removal(client: AsyncClient):
    owner_token = await create_test_user(client, "clark.kent@dailyplanet.io", "Clark")
    owner_headers = {"Authorization": f"Bearer {owner_token}"}

    # Create Org
    org_res = await client.post(
        "/api/v1/organizations",
        headers=owner_headers,
        json={"name": "Daily Planet Media"},
    )
    org_id = org_res.json()["data"]["id"]

    # Roles
    roles_res = await client.get(f"/api/v1/organizations/{org_id}/roles", headers=owner_headers)
    roles = roles_res.json()["data"]
    manager_role = next(r for r in roles if r["name"] == "Manager")
    viewer_role = next(r for r in roles if r["name"] == "Viewer")

    # Invite Jimmy Olsen
    invite_res = await client.post(
        f"/api/v1/organizations/{org_id}/invitations",
        headers=owner_headers,
        json={"email": "jimmy.olsen@dailyplanet.io", "role_id": viewer_role["id"]},
    )
    invitation_token = invite_res.json()["data"]["invitation_token"]

    # Jimmy registers and accepts
    jimmy_token = await create_test_user(client, "jimmy.olsen@dailyplanet.io", "Jimmy")
    jimmy_headers = {"Authorization": f"Bearer {jimmy_token}"}
    accept_res = await client.post(
        "/api/v1/organizations/invitations/accept",
        headers=jimmy_headers,
        json={"invitation_token": invitation_token},
    )
    jimmy_member_id = accept_res.json()["data"]["id"]

    # Owner promotes Jimmy to Manager
    update_role_res = await client.put(
        f"/api/v1/organizations/{org_id}/members/{jimmy_member_id}/role",
        headers=owner_headers,
        json={"role_id": manager_role["id"]},
    )
    assert update_role_res.status_code == 200
    assert update_role_res.json()["data"]["role"]["name"] == "Manager"

    # Owner removes Jimmy from Organization
    remove_res = await client.delete(
        f"/api/v1/organizations/{org_id}/members/{jimmy_member_id}",
        headers=owner_headers,
    )
    assert remove_res.status_code == 200

    # Verify members count is back to 1
    members_res = await client.get(f"/api/v1/organizations/{org_id}/members", headers=owner_headers)
    assert len(members_res.json()["data"]) == 1
