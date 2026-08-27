from datetime import datetime, timezone
import pytest
from httpx import AsyncClient


async def setup_org_and_auth(client: AsyncClient, email: str, org_name: str) -> tuple[str, str, str]:
    reg_res = await client.post(
        "/api/v1/auth/register",
        json={
            "email": email,
            "password": "Password123!",
            "first_name": "Copilot",
            "last_name": "User",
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
async def test_ai_copilot_conversational_and_summarizer(client: AsyncClient):
    token, org_id, user_id = await setup_org_and_auth(client, "copilot@crm.io", "Copilot AI Org")
    headers = {"Authorization": f"Bearer {token}", "X-Organization-Id": org_id}

    # 1. Create Customer & Opportunity to populate context
    cust_res = await client.post(
        "/api/v1/customers",
        headers=headers,
        json={"name": "NVIDIA Corporation", "annual_revenue": 1000000.0},
    )
    cust_id = cust_res.json()["data"]["id"]

    pipes_res = await client.get("/api/v1/pipelines", headers=headers)
    default_pipe = pipes_res.json()["data"][0]

    await client.post(
        "/api/v1/opportunities",
        headers=headers,
        json={
            "title": "Blackwell GPU Software Licensing",
            "amount": 450000.0,
            "customer_id": cust_id,
            "pipeline_id": default_pipe["id"],
            "stage_id": default_pipe["stages"][1]["id"],
        },
    )

    # 2. Test Copilot Chat: Pipeline Query
    chat_res = await client.post(
        "/api/v1/copilot/chat",
        headers=headers,
        json={"message": "What is the status of my open pipeline and deals?"},
    )
    assert chat_res.status_code == 200
    chat_data = chat_res.json()["data"]
    assert chat_data["intent"] == "PIPELINE_QUERY"
    assert "open deals" in chat_data["response"]
    assert len(chat_data["referenced_entities"]) >= 1
    assert len(chat_data["suggested_actions"]) >= 2

    # 3. Test Copilot Chat: Customer Query
    cust_chat = await client.post(
        "/api/v1/copilot/chat",
        headers=headers,
        json={"message": "Who are our top champion customer accounts?"},
    )
    assert cust_chat.status_code == 200
    assert cust_chat.json()["data"]["intent"] == "CUSTOMER_QUERY"

    # 4. Test Meeting Note Summarizer Endpoint
    raw_notes = (
        "Client sync call with NVIDIA VP of Engineering. They loved the demo and agreed to proceed.\n"
        "Need to prepare revised CPQ pricing quote with a 10% volume discount by tomorrow.\n"
        "Security team requested SOC2 Type II compliance pack and API schema."
    )
    summary_res = await client.post(
        "/api/v1/copilot/summarize-notes",
        headers=headers,
        json={"raw_notes": raw_notes},
    )
    assert summary_res.status_code == 200
    sum_data = summary_res.json()["data"]
    assert len(sum_data["action_items"]) >= 2
    assert len(sum_data["key_decisions"]) >= 1
    assert sum_data["sentiment"] == "POSITIVE"
    assert "Next Steps:" in sum_data["suggested_follow_up_email"]

    # 5. Test Smart Compose Email Generator
    compose_res = await client.post(
        "/api/v1/copilot/smart-compose",
        headers=headers,
        json={
            "topic": "POST_DEMO",
            "recipient_name": "Jensen",
            "company_name": "NVIDIA",
            "context_notes": "Focused on real-time forecasting and lead qualification",
        },
    )
    assert compose_res.status_code == 200
    compose_data = compose_res.json()["data"]
    assert "Jensen" in compose_data["body"]
    assert "NVIDIA" in compose_data["subject"]
