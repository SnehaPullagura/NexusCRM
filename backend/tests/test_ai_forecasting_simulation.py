from datetime import datetime, timezone
import pytest
from httpx import AsyncClient


async def setup_org_and_auth(client: AsyncClient, email: str, org_name: str) -> tuple[str, str, str]:
    reg_res = await client.post(
        "/api/v1/auth/register",
        json={
            "email": email,
            "password": "Password123!",
            "first_name": "Forecast",
            "last_name": "Analyst",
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
async def test_ai_monte_carlo_forecasting_and_scenarios(client: AsyncClient):
    token, org_id, user_id = await setup_org_and_auth(client, "forecaster@crm.io", "Monte Carlo Org")
    headers = {"Authorization": f"Bearer {token}", "X-Organization-Id": org_id}

    # 1. Create Customer
    cust_res = await client.post(
        "/api/v1/customers",
        headers=headers,
        json={"name": "Oracle Cloud Systems", "annual_revenue": 500000.0},
    )
    cust_id = cust_res.json()["data"]["id"]

    # 2. Fetch Pipelines
    pipes_res = await client.get("/api/v1/pipelines", headers=headers)
    default_pipe = pipes_res.json()["data"][0]

    # 3. Create High-Value Open Opportunities
    await client.post(
        "/api/v1/opportunities",
        headers=headers,
        json={
            "title": "Autonomous Database Expansion",
            "amount": 120000.0,
            "customer_id": cust_id,
            "pipeline_id": default_pipe["id"],
            "stage_id": default_pipe["stages"][1]["id"],
        },
    )
    await client.post(
        "/api/v1/opportunities",
        headers=headers,
        json={
            "title": "OCI Infrastructure Migration",
            "amount": 80000.0,
            "customer_id": cust_id,
            "pipeline_id": default_pipe["id"],
            "stage_id": default_pipe["stages"][2]["id"],
        },
    )

    # 4. Fetch Forecasting Studio Data (Monte Carlo 1,000 runs)
    studio_res = await client.get("/api/v1/forecasting/studio", headers=headers)
    assert studio_res.status_code == 200
    studio_data = studio_res.json()["data"]
    mc = studio_data["monte_carlo"]

    assert mc["iterations"] == 1000
    assert mc["conservative_p10"] <= mc["expected_p50"] <= mc["optimistic_p90"]
    assert len(mc["distribution"]) == 10
    assert len(studio_data["anomalies"]) >= 1
    assert len(studio_data["executive_insights"]) >= 2
    assert "COMMIT" in studio_data["forecast_categories"]

    # 5. Run What-If Scenario Simulation
    scenario_res = await client.post(
        "/api/v1/forecasting/scenario",
        headers=headers,
        json={
            "win_rate_modifier_pct": 15.0,
            "deal_size_modifier_pct": 10.0,
            "cycle_days_modifier_pct": -20.0,
        },
    )
    assert scenario_res.status_code == 200
    sc_data = scenario_res.json()["data"]
    assert sc_data["simulated_forecast"] > sc_data["baseline_forecast"]
    assert sc_data["forecast_delta"] > 0
    assert sc_data["forecast_delta_pct"] > 0
    assert len(sc_data["insights"]) >= 1
