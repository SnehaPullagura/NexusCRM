import pytest
from httpx import AsyncClient


async def setup_org_and_auth(client: AsyncClient, email: str, org_name: str) -> tuple[str, str]:
    reg_res = await client.post(
        "/api/v1/auth/register",
        json={
            "email": email,
            "password": "Password123!",
            "first_name": "Sales",
            "last_name": "Leader",
        },
    )
    token = reg_res.json()["data"]["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    org_res = await client.post(
        "/api/v1/organizations",
        headers=headers,
        json={"name": org_name},
    )
    org_id = org_res.json()["data"]["id"]
    return token, org_id


@pytest.mark.asyncio
async def test_lead_lifecycle_and_conversion(client: AsyncClient):
    token, org_id = await setup_org_and_auth(client, "leadgen@revenue.io", "Revenue Org")
    headers = {"Authorization": f"Bearer {token}", "X-Organization-Id": org_id}

    # 1. Create High-Value Lead
    lead_payload = {
        "first_name": "Tony",
        "last_name": "Stark",
        "email": "tony@starkindustries.com",
        "phone": "+1 555-9081",
        "company_name": "Stark Industries",
        "job_title": "Chief Executive Officer",
        "source": "REFERRAL",
        "priority": "URGENT",
        "estimated_budget": 250000.0,
        "industry": "Aerospace",
        "city": "Malibu",
    }
    create_res = await client.post("/api/v1/leads", headers=headers, json=lead_payload)
    assert create_res.status_code == 201
    lead_data = create_res.json()["data"]
    lead_id = lead_data["id"]
    assert lead_data["company_name"] == "Stark Industries"
    assert lead_data["score"] >= 80  # High heuristic score due to urgent, referral, 250k budget

    # 2. Convert Lead into Customer + Contact + Deal
    convert_res = await client.post(
        f"/api/v1/leads/{lead_id}/convert",
        headers=headers,
        json={
            "opportunity_title": "Stark Industries — Global Defense Software",
            "opportunity_amount": 250000.0,
        },
    )
    assert convert_res.status_code == 200
    conv_data = convert_res.json()["data"]
    assert conv_data["lead_id"] == lead_id
    assert conv_data["customer_name"] == "Stark Industries"
    assert conv_data["contact_name"] == "Tony Stark"
    assert conv_data["opportunity_id"] is not None

    # 3. Verify Lead status is CONVERTED
    get_lead_res = await client.get(f"/api/v1/leads/{lead_id}", headers=headers)
    assert get_lead_res.json()["data"]["status"] == "CONVERTED"


@pytest.mark.asyncio
async def test_pipelines_and_kanban_opportunities(client: AsyncClient):
    token, org_id = await setup_org_and_auth(client, "cro@enterprise.io", "Enterprise CRO Org")
    headers = {"Authorization": f"Bearer {token}", "X-Organization-Id": org_id}

    # 1. List Pipelines (Auto-seeds default templates)
    pipe_res = await client.get("/api/v1/pipelines", headers=headers)
    assert pipe_res.status_code == 200
    pipelines = pipe_res.json()["data"]
    assert len(pipelines) >= 2
    default_pipe = next(p for p in pipelines if p["is_default"])
    pipe_id = default_pipe["id"]
    stages = default_pipe["stages"]
    discovery_stage = stages[0]
    won_stage = next(s for s in stages if s["is_won_stage"])

    # 2. Create Customer for Opportunity
    cust_res = await client.post(
        "/api/v1/customers",
        headers=headers,
        json={"name": "Wayne Enterprises", "annual_revenue": 1000000.0},
    )
    cust_id = cust_res.json()["data"]["id"]

    # 3. Create Opportunity Deal
    opp_payload = {
        "title": "Wayne Tech Infrastructure Deal",
        "customer_id": cust_id,
        "pipeline_id": pipe_id,
        "stage_id": discovery_stage["id"],
        "amount": 100000.0,
    }
    opp_res = await client.post("/api/v1/opportunities", headers=headers, json=opp_payload)
    assert opp_res.status_code == 201
    opp_data = opp_res.json()["data"]
    opp_id = opp_data["id"]
    assert opp_data["amount"] == 100000.0
    assert opp_data["weighted_amount"] == 10000.0  # 100k * 10%
    assert opp_data["status"] == "OPEN"

    # 4. Fetch Kanban Board
    kanban_res = await client.get(f"/api/v1/opportunities/kanban/{pipe_id}", headers=headers)
    assert kanban_res.status_code == 200
    kanban = kanban_res.json()["data"]
    assert kanban["total_pipeline_value"] == 100000.0
    assert len(kanban["columns"]) == len(stages)
    assert kanban["columns"][0]["count"] == 1

    # 5. Transition Stage to Closed Won
    trans_res = await client.post(
        f"/api/v1/opportunities/{opp_id}/transition",
        headers=headers,
        json={"stage_id": won_stage["id"]},
    )
    assert trans_res.status_code == 200
    updated_opp = trans_res.json()["data"]
    assert updated_opp["status"] == "WON"
    assert updated_opp["win_probability"] == 100

    # 6. Check Pipeline Metrics
    metrics_res = await client.get("/api/v1/opportunities/metrics", headers=headers)
    assert metrics_res.status_code == 200
    metrics = metrics_res.json()["data"]
    assert metrics["won_deals_count"] == 1
    assert metrics["won_revenue"] == 100000.0
    assert metrics["win_rate_percentage"] == 100.0
