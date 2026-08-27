from datetime import datetime, timezone
import pytest
from httpx import AsyncClient


async def setup_org_and_auth(client: AsyncClient, email: str, org_name: str) -> tuple[str, str, str]:
    reg_res = await client.post(
        "/api/v1/auth/register",
        json={
            "email": email,
            "password": "Password123!",
            "first_name": "Search",
            "last_name": "Specialist",
        },
    )
    data = reg_res.json()["data"]
    token = data["access_token"]
    user_id = data["user"]["id"]
    headers = {"Authorization": f"Bearer {token}"}

    org_res = await client.post(
        "/api/v1/organizations",
        headers=headers,
        json={"name": org_name},
    )
    org_id = org_res.json()["data"]["id"]
    return token, org_id, user_id


@pytest.mark.asyncio
async def test_unified_search_and_command_palette(client: AsyncClient):
    token, org_id, user_id = await setup_org_and_auth(client, "searcher@crm.io", "Search Engine Org")
    headers = {"Authorization": f"Bearer {token}", "X-Organization-Id": org_id}

    # 1. Create Customer
    cust_res = await client.post(
        "/api/v1/customers",
        headers=headers,
        json={"name": "OpenAI Global Holdings", "industry": "Artificial Intelligence"},
    )
    cust_id = cust_res.json()["data"]["id"]

    # 2. Create Lead
    await client.post(
        "/api/v1/leads",
        headers=headers,
        json={
            "first_name": "Sam",
            "last_name": "Altman",
            "company_name": "OpenAI Global Holdings",
            "email": "sam@openai.com",
            "job_title": "CEO",
        },
    )

    # 3. Create Task
    await client.post(
        "/api/v1/tasks",
        headers=headers,
        json={
            "title": "OpenAI Annual Contract Review",
            "customer_id": cust_id,
            "priority": "HIGH",
        },
    )

    # 4. Search with query 'OpenAI' across ALL entities
    search_res = await client.get("/api/v1/search?q=OpenAI", headers=headers)
    assert search_res.status_code == 200
    res_data = search_res.json()["data"]
    assert res_data["total_results"] >= 3
    assert res_data["entity_counts"]["CUSTOMERS"] >= 1
    assert res_data["entity_counts"]["LEADS"] >= 1
    assert res_data["entity_counts"]["TASKS"] >= 1

    # Verify score ordering (exact or prefix match has highest score)
    results = res_data["results"]
    for i in range(len(results) - 1):
        assert results[i]["score"] >= results[i + 1]["score"]

    # 5. Faceted search filtering by entity_type=CUSTOMERS
    facet_res = await client.get("/api/v1/search?q=OpenAI&entity_type=CUSTOMERS", headers=headers)
    assert facet_res.status_code == 200
    facet_data = facet_res.json()["data"]
    assert len(facet_data["results"]) == 1
    assert facet_data["results"][0]["entity_type"] == "CUSTOMER"

    # 6. Fetch Quick Commands
    cmd_res = await client.get("/api/v1/search/commands", headers=headers)
    assert cmd_res.status_code == 200
    commands = cmd_res.json()["data"]
    assert len(commands) >= 5
    nav_commands = [c for c in commands if c["category"] == "Navigation"]
    action_commands = [c for c in commands if c["category"] == "Quick Actions"]
    assert len(nav_commands) >= 3
    assert len(action_commands) >= 2
