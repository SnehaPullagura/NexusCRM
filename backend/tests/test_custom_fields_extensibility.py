from datetime import datetime, timezone
import pytest
from httpx import AsyncClient


async def setup_org_and_auth(client: AsyncClient, email: str, org_name: str) -> tuple[str, str, str]:
    reg_res = await client.post(
        "/api/v1/auth/register",
        json={
            "email": email,
            "password": "Password123!",
            "first_name": "Custom",
            "last_name": "FieldsAdmin",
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
async def test_dynamic_custom_fields_lifecycle_and_validation(client: AsyncClient):
    token, org_id, user_id = await setup_org_and_auth(client, "schema_admin@crm.io", "Extensible SaaS Org")
    headers = {"Authorization": f"Bearer {token}", "X-Organization-Id": org_id}

    # 1. Create Custom Field Definition: SELECT (SLA Tier)
    sla_res = await client.post(
        "/api/v1/custom-fields/definitions",
        headers=headers,
        json={
            "entity_type": "CUSTOMER",
            "field_key": "sla_tier",
            "label": "Service Level Tier",
            "field_type": "SELECT",
            "is_required": True,
            "options": ["PLATINUM_24_7", "GOLD_12_5", "STANDARD_COMMUNITY"],
            "default_value": "STANDARD_COMMUNITY",
        },
    )
    assert sla_res.status_code == 201
    sla_data = sla_res.json()["data"]
    sla_id = sla_data["id"]

    # 2. Create Custom Field Definition: CURRENCY (Target ACV)
    acv_res = await client.post(
        "/api/v1/custom-fields/definitions",
        headers=headers,
        json={
            "entity_type": "CUSTOMER",
            "field_key": "target_acv",
            "label": "Target Contract ACV",
            "field_type": "CURRENCY",
            "min_value": 1000.0,
            "max_value": 500000.0,
        },
    )
    assert acv_res.status_code == 201

    # 3. Create Custom Field Definition: TEXT with Regex (Security Clearance Code)
    sec_res = await client.post(
        "/api/v1/custom-fields/definitions",
        headers=headers,
        json={
            "entity_type": "CUSTOMER",
            "field_key": "clearance_code",
            "label": "Security Clearance Code",
            "field_type": "TEXT",
            "validation_regex": "^SEC-[0-9]{4}$",
        },
    )
    assert sec_res.status_code == 201

    # 4. List Definitions for CUSTOMER
    list_res = await client.get("/api/v1/custom-fields/definitions?entity_type=CUSTOMER", headers=headers)
    assert list_res.status_code == 200
    defs = list_res.json()["data"]
    assert len(defs) == 3

    # 5. Create Customer
    cust_res = await client.post(
        "/api/v1/customers",
        headers=headers,
        json={"name": "Lockheed Martin Systems"},
    )
    cust_id = cust_res.json()["data"]["id"]

    # 6. Save Custom Field Values on Customer
    save_res = await client.post(
        f"/api/v1/custom-fields/values/CUSTOMER/{cust_id}",
        headers=headers,
        json={
            "values": {
                "sla_tier": "PLATINUM_24_7",
                "target_acv": 150000.0,
                "clearance_code": "SEC-8842",
            }
        },
    )
    assert save_res.status_code == 200
    vals_data = save_res.json()["data"]
    assert vals_data["values"]["sla_tier"] == "PLATINUM_24_7"
    assert vals_data["values"]["target_acv"] == 150000.0
    assert vals_data["values"]["clearance_code"] == "SEC-8842"

    # 7. Test Validation Failure: Invalid Regex
    bad_regex = await client.post(
        f"/api/v1/custom-fields/values/CUSTOMER/{cust_id}",
        headers=headers,
        json={"values": {"clearance_code": "INVALID_FORMAT"}},
    )
    assert bad_regex.status_code == 422

    # 8. Test Validation Failure: Numeric Out of Bounds (min_value 1000)
    bad_num = await client.post(
        f"/api/v1/custom-fields/values/CUSTOMER/{cust_id}",
        headers=headers,
        json={"values": {"target_acv": 500.0}},
    )
    assert bad_num.status_code == 422

    # 9. Get Entity Custom Fields
    get_vals = await client.get(f"/api/v1/custom-fields/values/CUSTOMER/{cust_id}", headers=headers)
    assert get_vals.status_code == 200
    assert get_vals.json()["data"]["values"]["sla_tier"] == "PLATINUM_24_7"

    # 10. Update and Delete Definition
    up_res = await client.put(
        f"/api/v1/custom-fields/definitions/{sla_id}",
        headers=headers,
        json={"label": "Enterprise SLA Tier"},
    )
    assert up_res.status_code == 200
    assert up_res.json()["data"]["label"] == "Enterprise SLA Tier"

    del_res = await client.delete(f"/api/v1/custom-fields/definitions/{sla_id}", headers=headers)
    assert del_res.status_code == 200
