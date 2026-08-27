from datetime import datetime, timezone
import pytest
from httpx import AsyncClient


async def setup_org_and_auth(client: AsyncClient, email: str, org_name: str) -> tuple[str, str, str]:
    reg_res = await client.post(
        "/api/v1/auth/register",
        json={
            "email": email,
            "password": "Password123!",
            "first_name": "Growth",
            "last_name": "Strategist",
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
async def test_rfm_segmentation_and_next_best_actions(client: AsyncClient):
    token, org_id, user_id = await setup_org_and_auth(client, "nba@crm.io", "Segmentation AI Org")
    headers = {"Authorization": f"Bearer {token}", "X-Organization-Id": org_id}

    # 1. Create Champion VIP customer
    await client.post(
        "/api/v1/customers",
        headers=headers,
        json={"name": "Stripe Global Inc", "annual_revenue": 250000.0, "industry": "FinTech"},
    )

    # 2. Create At-Risk customer
    await client.post(
        "/api/v1/customers",
        headers=headers,
        json={"name": "Legacy Retailers LLC", "annual_revenue": 75000.0, "status": "CHURN_RISK"},
    )

    # 3. Create Potential High-Value customer
    await client.post(
        "/api/v1/customers",
        headers=headers,
        json={"name": "Fresh AI Startup", "annual_revenue": 15000.0, "industry": "SaaS"},
    )

    # 4. Fetch RFM Segmentation Overview
    seg_res = await client.get("/api/v1/segmentation/overview", headers=headers)
    assert seg_res.status_code == 200
    seg_data = seg_res.json()["data"]
    assert len(seg_data["segments"]) == 5
    assert len(seg_data["customers"]) >= 3
    assert len(seg_data["top_next_best_actions"]) >= 2

    # Check that Next-Best-Actions are sorted by priority (URGENT first)
    actions = seg_data["top_next_best_actions"]
    if len(actions) >= 2:
        assert actions[0]["priority"] in ("URGENT", "HIGH")

    # 5. Test Completing an Action
    act_id = actions[0]["id"]
    comp_res = await client.post(f"/api/v1/segmentation/nba/{act_id}/complete", headers=headers)
    assert comp_res.status_code == 200
    assert comp_res.json()["data"]["completed"] is True

    # 6. Test NLP Sentiment & Entity Extraction Endpoint
    sample_text = (
        "This is an URGENT request! The CFO has approved a $150,000 budget, but we are evaluating "
        "Salesforce if response times do not improve immediately."
    )
    nlp_res = await client.post(
        "/api/v1/segmentation/nlp-analyze",
        headers=headers,
        json={"text": sample_text},
    )
    assert nlp_res.status_code == 200
    nlp_data = nlp_res.json()["data"]
    assert nlp_data["sentiment"] in ("URGENT", "NEGATIVE")
    assert any(e["type"] == "COMPETITOR" and e["text"] == "Salesforce" for e in nlp_data["extracted_entities"])
    assert any(e["type"] == "BUDGET_SIGNAL" for e in nlp_data["extracted_entities"])
    assert len(nlp_data["key_insights"]) >= 2
