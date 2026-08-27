from datetime import datetime, timezone
import pytest
from httpx import AsyncClient


async def setup_org_and_auth(client: AsyncClient, email: str, org_name: str) -> tuple[str, str, str]:
    reg_res = await client.post(
        "/api/v1/auth/register",
        json={
            "email": email,
            "password": "Password123!",
            "first_name": "Revenue",
            "last_name": "Executive",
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
async def test_executive_dashboard_and_reporting(client: AsyncClient):
    token, org_id, user_id = await setup_org_and_auth(client, "exec@crm.io", "Executive Org")
    headers = {"Authorization": f"Bearer {token}", "X-Organization-Id": org_id}

    # 1. Create Customer
    cust_res = await client.post(
        "/api/v1/customers",
        headers=headers,
        json={"name": "Stripe Global Inc", "annual_revenue": 10000000.0},
    )
    cust_id = cust_res.json()["data"]["id"]

    # 2. Create Opportunity
    pipes_res = await client.get("/api/v1/pipelines", headers=headers)
    pipelines = pipes_res.json()["data"]
    default_pipe = pipelines[0]
    stages = default_pipe["stages"]
    stage_id = stages[0]["id"]

    opp_res = await client.post(
        "/api/v1/opportunities",
        headers=headers,
        json={
            "title": "Global Enterprise Billing",
            "amount": 120000.0,
            "pipeline_id": default_pipe["id"],
            "stage_id": stage_id,
            "customer_id": cust_id,
        },
    )
    assert opp_res.status_code == 201

    # 3. Create Quote and Invoice
    prod_list = await client.get("/api/v1/products", headers=headers)
    products = prod_list.json()["data"]
    prod_id = products[0]["id"]

    quote_res = await client.post(
        "/api/v1/quotes",
        headers=headers,
        json={
            "title": "Enterprise Cloud Tier",
            "customer_id": cust_id,
            "items": [{"product_id": prod_id, "description": "Core", "quantity": 2, "unit_price": 50000.0}],
        },
    )
    quote_id = quote_res.json()["data"]["id"]
    await client.patch(f"/api/v1/quotes/{quote_id}/status", headers=headers, json={"status": "ACCEPTED"})

    inv_res = await client.post(f"/api/v1/invoices/from-quote/{quote_id}", headers=headers)
    inv_id = inv_res.json()["data"]["id"]
    await client.post(f"/api/v1/invoices/{inv_id}/payments", headers=headers, json={"amount": 100000.0})

    # 4. Fetch Executive Dashboard
    dash_res = await client.get("/api/v1/analytics/dashboard", headers=headers)
    assert dash_res.status_code == 200
    dash = dash_res.json()["data"]

    # Verify Revenue Metrics
    rev = dash["revenue"]
    assert rev["collected_cash"] >= 100000.0
    assert rev["mrr"] > 0
    assert rev["arr"] > 0

    # Verify Velocity Metrics
    vel = dash["velocity"]
    assert vel["open_deals_count"] >= 1
    assert vel["velocity_score"] > 0
    assert vel["total_pipeline_value"] >= 120000.0

    # Verify Funnel
    funnel = dash["funnel"]
    assert len(funnel) >= 1
    assert funnel[0]["deals_count"] >= 1

    # 5. Fetch Velocity Endpoint
    vel_res = await client.get("/api/v1/analytics/velocity", headers=headers)
    assert vel_res.status_code == 200
    assert vel_res.json()["data"]["win_rate_pct"] > 0

    # 6. Fetch Rep Performance Endpoint
    reps_res = await client.get("/api/v1/analytics/reps", headers=headers)
    assert reps_res.status_code == 200

    # 7. Test Export CSV
    csv_res = await client.get(
        "/api/v1/analytics/export?report_type=EXECUTIVE_REVENUE&export_format=CSV",
        headers=headers,
    )
    assert csv_res.status_code == 200
    assert "text/csv" in csv_res.headers["content-type"]
    assert "Monthly Recurring Revenue" in csv_res.text

    # 8. Test Export JSON
    json_res = await client.get(
        "/api/v1/analytics/export?report_type=EXECUTIVE_REVENUE&export_format=JSON",
        headers=headers,
    )
    assert json_res.status_code == 200
    assert "application/json" in json_res.headers["content-type"]
