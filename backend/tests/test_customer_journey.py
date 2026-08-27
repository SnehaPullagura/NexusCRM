from datetime import datetime, timezone
import pytest
from httpx import AsyncClient


async def setup_org_and_auth(client: AsyncClient, email: str, org_name: str) -> tuple[str, str]:
    reg_res = await client.post(
        "/api/v1/auth/register",
        json={
            "email": email,
            "password": "Password123!",
            "first_name": "Journey",
            "last_name": "Lead",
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
async def test_customer_journey_aggregation_and_health_scoring(client: AsyncClient):
    token, org_id = await setup_org_and_auth(client, "journey@crm.io", "Journey Org")
    headers = {"Authorization": f"Bearer {token}", "X-Organization-Id": org_id}

    # 1. Create Customer
    cust_res = await client.post(
        "/api/v1/customers",
        headers=headers,
        json={"name": "Pied Piper Technologies", "annual_revenue": 850000.0},
    )
    assert cust_res.status_code == 201
    cust_id = cust_res.json()["data"]["id"]

    # 2. Log Activity (Meeting)
    await client.post(
        "/api/v1/activities",
        headers=headers,
        json={
            "activity_type": "MEETING",
            "title": "Quarterly Technical Architecture Review",
            "description": "Reviewed middle-out compression performance with CTO",
            "customer_id": cust_id,
        },
    )

    # 3. Create Task & Complete It
    task_res = await client.post(
        "/api/v1/tasks",
        headers=headers,
        json={
            "title": "Deliver Architecture Whitepaper",
            "priority": "HIGH",
            "task_type": "REVIEW",
            "customer_id": cust_id,
        },
    )
    task_id = task_res.json()["data"]["id"]
    await client.patch(
        f"/api/v1/tasks/{task_id}/status",
        headers=headers,
        json={"status": "COMPLETED"},
    )

    # 4. Create Quote & Accept It
    prod_list = await client.get("/api/v1/products", headers=headers)
    products = prod_list.json()["data"]
    prod_id = products[0]["id"]

    quote_res = await client.post(
        "/api/v1/quotes",
        headers=headers,
        json={
            "title": "Enterprise Cloud Architecture",
            "customer_id": cust_id,
            "items": [
                {
                    "product_id": prod_id,
                    "description": "Enterprise Core",
                    "quantity": 1,
                    "unit_price": 24000.0,
                }
            ],
        },
    )
    quote_id = quote_res.json()["data"]["id"]
    await client.patch(
        f"/api/v1/quotes/{quote_id}/status",
        headers=headers,
        json={"status": "ACCEPTED"},
    )

    # 5. Generate Invoice and Pay It in Full
    inv_res = await client.post(f"/api/v1/invoices/from-quote/{quote_id}", headers=headers)
    inv_id = inv_res.json()["data"]["id"]
    await client.post(
        f"/api/v1/invoices/{inv_id}/payments",
        headers=headers,
        json={"amount": 24000.0, "payment_reference": "WIRE-PIED-001"},
    )

    # 6. Retrieve Unified Customer Journey
    journey_res = await client.get(f"/api/v1/journey/customer/{cust_id}", headers=headers)
    assert journey_res.status_code == 200
    journey = journey_res.json()["data"]

    assert journey["customer_name"] == "Pied Piper Technologies"
    assert journey["total_events"] >= 5
    assert journey["milestones_count"] >= 2

    # Verify event types exist in timeline stream
    event_types = [e["event_type"] for e in journey["events"]]
    assert "ACTIVITY" in event_types
    assert "QUOTE_LIFECYCLE" in event_types
    assert "INVOICE_BILLING" in event_types
    assert "TASK_COMPLETED" in event_types

    # 7. Check Deterministic Health Scoring
    health = journey["health"]
    assert health["overall_score"] >= 80
    assert health["health_status"] == "EXCELLENT"
    assert health["engagement_score"] > 0
    assert health["payment_score"] == 25
    assert health["task_sla_score"] == 20
    assert any("touchpoint" in s.lower() for s in health["positive_signals"])
    assert any("invoice" in s.lower() for s in health["positive_signals"])

    # 8. Check Journey Overview Stats
    overview_res = await client.get("/api/v1/journey/overview", headers=headers)
    assert overview_res.status_code == 200
    overview = overview_res.json()["data"]
    assert overview["total_tracked_customers"] >= 1
    assert overview["excellent_count"] >= 1
