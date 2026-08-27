import pytest
from httpx import AsyncClient


async def setup_org_and_auth(client: AsyncClient, email: str, org_name: str) -> tuple[str, str]:
    """Registers user and creates an organization, returning (token, org_id)."""
    reg_res = await client.post(
        "/api/v1/auth/register",
        json={
            "email": email,
            "password": "Password123!",
            "first_name": "Test",
            "last_name": "Admin",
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
async def test_customer_lifecycle_and_filtering(client: AsyncClient):
    token, org_id = await setup_org_and_auth(client, "ceo@acmecorp.com", "Acme Enterprise")
    headers = {"Authorization": f"Bearer {token}", "X-Organization-Id": org_id}

    # 1. Create Customer
    customer_payload = {
        "name": "Stark Industries",
        "industry": "Aerospace & Defense",
        "tier": "ENTERPRISE",
        "status": "VIP",
        "email": "contact@starkindustries.com",
        "annual_revenue": 5000000.0,
        "employee_count": 1200,
        "city": "New York",
        "country": "United States",
    }
    create_res = await client.post("/api/v1/customers", headers=headers, json=customer_payload)
    assert create_res.status_code == 201
    cust_data = create_res.json()["data"]
    cust_id = cust_data["id"]
    assert cust_data["name"] == "Stark Industries"
    assert cust_data["tier"] == "ENTERPRISE"
    assert cust_data["health_score"] == 80

    # 2. Create another Customer
    await client.post(
        "/api/v1/customers",
        headers=headers,
        json={
            "name": "Pym Technologies",
            "industry": "Biotechnology",
            "tier": "TIER_2",
            "status": "PROSPECT",
            "annual_revenue": 800000.0,
        },
    )

    # 3. Filter customers by Tier
    list_res = await client.get("/api/v1/customers?tier=ENTERPRISE", headers=headers)
    assert list_res.status_code == 200
    assert list_res.json()["meta"]["total_items"] == 1
    assert list_res.json()["data"][0]["name"] == "Stark Industries"

    # 4. Search by Name
    search_res = await client.get("/api/v1/customers?search=Pym", headers=headers)
    assert search_res.status_code == 200
    assert search_res.json()["meta"]["total_items"] == 1
    assert search_res.json()["data"][0]["name"] == "Pym Technologies"

    # 5. Customer Aggregated Stats
    stats_res = await client.get("/api/v1/customers/stats", headers=headers)
    assert stats_res.status_code == 200
    stats = stats_res.json()["data"]
    assert stats["total_customers"] == 2
    assert stats["total_annual_revenue"] == 5800000.0

    # 6. Update Customer
    update_res = await client.put(
        f"/api/v1/customers/{cust_id}",
        headers=headers,
        json={"annual_revenue": 6000000.0, "status": "ACTIVE_CUSTOMER"},
    )
    assert update_res.status_code == 200
    assert update_res.json()["data"]["annual_revenue"] == 6000000.0


@pytest.mark.asyncio
async def test_contacts_and_associations(client: AsyncClient):
    token, org_id = await setup_org_and_auth(client, "rep@salesforce.com", "Sales Org")
    headers = {"Authorization": f"Bearer {token}", "X-Organization-Id": org_id}

    # 1. Create Customer
    c_res = await client.post(
        "/api/v1/customers",
        headers=headers,
        json={"name": "Wayne Enterprises"},
    )
    cust_id = c_res.json()["data"]["id"]

    # 2. Create Contacts for Wayne Enterprises
    contact_1 = {
        "customer_id": cust_id,
        "first_name": "Lucius",
        "last_name": "Fox",
        "email": "lucius@wayneenterprises.com",
        "job_title": "CEO",
        "is_primary": True,
        "is_decision_maker": True,
    }
    c1_res = await client.post("/api/v1/contacts", headers=headers, json=contact_1)
    assert c1_res.status_code == 201
    c1_data = c1_res.json()["data"]
    assert c1_data["full_name"] == "Lucius Fox"
    assert c1_data["is_decision_maker"] is True

    # 3. List contacts by Customer
    by_cust_res = await client.get(f"/api/v1/contacts/by-customer/{cust_id}", headers=headers)
    assert by_cust_res.status_code == 200
    assert len(by_cust_res.json()["data"]) == 1
    assert by_cust_res.json()["data"][0]["first_name"] == "Lucius"


@pytest.mark.asyncio
async def test_unified_activity_engine_and_customer_timeline(client: AsyncClient):
    token, org_id = await setup_org_and_auth(client, "ops@apex.com", "Apex Corporation")
    headers = {"Authorization": f"Bearer {token}", "X-Organization-Id": org_id}

    # 1. Create Customer and Contact
    c_res = await client.post("/api/v1/customers", headers=headers, json={"name": "Cyberdyne Systems"})
    cust_id = c_res.json()["data"]["id"]

    ct_res = await client.post(
        "/api/v1/contacts",
        headers=headers,
        json={"customer_id": cust_id, "first_name": "Miles", "last_name": "Dyson", "email": "miles@cyberdyne.com"},
    )
    contact_id = ct_res.json()["data"]["id"]

    # 2. Log Call Activity
    call_res = await client.post(
        "/api/v1/activities",
        headers=headers,
        json={
            "activity_type": "CALL",
            "title": "Discovery Call regarding Neural Net processor",
            "description": "Discussed initial technical requirements and scope.",
            "duration_minutes": 30,
            "customer_id": cust_id,
            "contact_id": contact_id,
        },
    )
    assert call_res.status_code == 201

    # 3. Log Meeting Activity
    meeting_res = await client.post(
        "/api/v1/activities",
        headers=headers,
        json={
            "activity_type": "MEETING",
            "title": "Architecture Deep Dive Demo",
            "description": "Demonstrated AI pipeline integration and compliance.",
            "duration_minutes": 60,
            "customer_id": cust_id,
            "contact_id": contact_id,
        },
    )
    assert meeting_res.status_code == 201

    # 4. Get Customer Chronological Timeline
    timeline_res = await client.get(f"/api/v1/activities/customer/{cust_id}", headers=headers)
    assert timeline_res.status_code == 200
    timeline = timeline_res.json()["data"]
    assert len(timeline) == 2
    assert timeline[0]["activity_type"] in ["CALL", "MEETING"]

    # 5. Customer 360 view shows activities count
    cust_360_res = await client.get(f"/api/v1/customers/{cust_id}", headers=headers)
    assert cust_360_res.status_code == 200
    assert cust_360_res.json()["data"]["activities_count"] == 2
    assert cust_360_res.json()["data"]["contacts_count"] == 1
