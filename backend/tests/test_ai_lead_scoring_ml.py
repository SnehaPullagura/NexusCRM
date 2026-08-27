from datetime import datetime, timezone
import pytest
from httpx import AsyncClient


async def setup_org_and_auth(client: AsyncClient, email: str, org_name: str) -> tuple[str, str, str]:
    reg_res = await client.post(
        "/api/v1/auth/register",
        json={
            "email": email,
            "password": "Password123!",
            "first_name": "Data",
            "last_name": "Scientist",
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
async def test_ai_lead_scoring_and_win_probability(client: AsyncClient):
    token, org_id, user_id = await setup_org_and_auth(client, "aiml@crm.io", "AI Research Org")
    headers = {"Authorization": f"Bearer {token}", "X-Organization-Id": org_id}

    # 1. Create Lead with Enterprise attributes
    lead_res = await client.post(
        "/api/v1/leads",
        headers=headers,
        json={
            "first_name": "Demis",
            "last_name": "Hassabis",
            "company_name": "DeepMind Technologies",
            "email": "demis@deepmind.com",
            "phone": "+44-20-7946-0950",
            "source": "EVENT_CONFERENCE",
            "estimated_budget": 250000.0,
            "job_title": "CEO",
        },
    )
    lead_id = lead_res.json()["data"]["id"]

    # 2. Score Lead with AI endpoint
    score_res = await client.get(f"/api/v1/ai-insights/score-lead/{lead_id}", headers=headers)
    assert score_res.status_code == 200
    score_data = score_res.json()["data"]
    assert score_data["score"] >= 70
    assert score_data["grade"] in ("A", "B")
    assert len(score_data["positive_factors"]) >= 2
    assert "demis@deepmind.com" in lead_res.json()["data"]["email"]

    # 3. Create Customer and Opportunity for Win Probability test
    cust_res = await client.post(
        "/api/v1/customers",
        headers=headers,
        json={"name": "Alphabet Inc", "tier": "TIER_1"},
    )
    cust_id = cust_res.json()["data"]["id"]

    pipes_res = await client.get("/api/v1/pipelines", headers=headers)
    default_pipe = pipes_res.json()["data"][0]

    opp_res = await client.post(
        "/api/v1/opportunities",
        headers=headers,
        json={
            "title": "Quantum Compute Cluster Licensing",
            "amount": 150000.0,
            "customer_id": cust_id,
            "pipeline_id": default_pipe["id"],
            "stage_id": default_pipe["stages"][1]["id"],
        },
    )
    opp_id = opp_res.json()["data"]["id"]

    # 4. Predict Deal Win Probability
    deal_ai_res = await client.get(f"/api/v1/ai-insights/predict-deal/{opp_id}", headers=headers)
    assert deal_ai_res.status_code == 200
    deal_ai = deal_ai_res.json()["data"]
    assert deal_ai["win_probability"] >= 50
    assert deal_ai["risk_level"] in ("LOW", "MEDIUM")
    assert len(deal_ai["top_drivers"]) >= 1

    # 5. Fetch AI Decision Hub Overview
    overview_res = await client.get("/api/v1/ai-insights/overview", headers=headers)
    assert overview_res.status_code == 200
    hub = overview_res.json()["data"]
    assert hub["lead_scoring_model"]["accuracy_auc_roc"] > 0.80
    assert hub["deal_win_model"]["accuracy_auc_roc"] > 0.80
    assert len(hub["recent_lead_predictions"]) >= 1
    assert len(hub["recent_deal_predictions"]) >= 1

    # 6. Trigger Model Retraining Pipeline
    retrain_res = await client.post("/api/v1/ai-insights/retrain", headers=headers)
    assert retrain_res.status_code == 200
    assert retrain_res.json()["data"]["retrained"] is True
