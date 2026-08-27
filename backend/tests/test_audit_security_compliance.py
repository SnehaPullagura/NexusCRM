from datetime import datetime, timezone
import pytest
from httpx import AsyncClient


async def setup_org_and_auth(client: AsyncClient, email: str, org_name: str) -> tuple[str, str, str]:
    reg_res = await client.post(
        "/api/v1/auth/register",
        json={
            "email": email,
            "password": "Password123!",
            "first_name": "Audit",
            "last_name": "Admin",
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
async def test_audit_ledger_and_gdpr_anonymization(client: AsyncClient):
    token, org_id, user_id = await setup_org_and_auth(client, "auditor@crm.io", "Compliance Corp")
    headers = {"Authorization": f"Bearer {token}", "X-Organization-Id": org_id}

    # 1. Create Customer
    cust_res = await client.post(
        "/api/v1/customers",
        headers=headers,
        json={
            "name": "Cloudflare Systems",
            "email": "contact@cloudflare.io",
            "phone": "+1-800-555-0199",
            "website": "https://cloudflare.io",
        },
    )
    assert cust_res.status_code == 201
    cust_id = cust_res.json()["data"]["id"]

    # 2. Update Customer to verify diff capture
    update_res = await client.put(
        f"/api/v1/customers/{cust_id}",
        headers=headers,
        json={"name": "Cloudflare Global Enterprise", "annual_revenue": 750000.0},
    )
    assert update_res.status_code == 200

    # 3. Fetch Security Compliance Summary
    sec_res = await client.get("/api/v1/audit/security-summary", headers=headers)
    assert sec_res.status_code == 200
    sec_data = sec_res.json()["data"]
    assert sec_data["soc2_compliance_status"] == "AUDIT_READY"
    assert sec_data["gdpr_article_17_pipeline"] == "OPERATIONAL"

    # 4. Execute GDPR Article 17 Data Anonymization Pipeline
    anon_res = await client.post(
        "/api/v1/audit/anonymize",
        headers=headers,
        json={"customer_id": cust_id, "reason": "User GDPR Right to Erasure Request"},
    )
    assert anon_res.status_code == 200
    anon_data = anon_res.json()["data"]
    assert anon_data["success"] is True
    assert anon_data["redacted_records_count"] >= 1

    # Verify Customer was redacted
    get_cust = await client.get(f"/api/v1/customers/{cust_id}", headers=headers)
    assert get_cust.status_code == 200
    assert "GDPR Anonymized" in get_cust.json()["data"]["name"]
    assert get_cust.json()["data"]["phone"] == "[REDACTED]"

    # 5. List Audit Logs
    logs_res = await client.get("/api/v1/audit/logs", headers=headers)
    assert logs_res.status_code == 200
    logs_items = logs_res.json()["data"]
    assert len(logs_items) >= 1
    assert any(log["action"] == "ANONYMIZE" for log in logs_items)

    # 6. Entity History Timeline
    hist_res = await client.get(f"/api/v1/audit/entity/CUSTOMER/{cust_id}", headers=headers)
    assert hist_res.status_code == 200
    hist_data = hist_res.json()["data"]
    assert len(hist_data) >= 1

    # 7. Export Audit CSV
    export_res = await client.get("/api/v1/audit/export", headers=headers)
    assert export_res.status_code == 200
    assert "text/csv" in export_res.headers["content-type"]
    assert "Timestamp (UTC)" in export_res.text
