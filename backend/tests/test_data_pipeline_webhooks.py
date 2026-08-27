from datetime import datetime, timezone
import pytest
from httpx import AsyncClient


async def setup_org_and_auth(client: AsyncClient, email: str, org_name: str) -> tuple[str, str, str]:
    reg_res = await client.post(
        "/api/v1/auth/register",
        json={
            "email": email,
            "password": "Password123!",
            "first_name": "Pipeline",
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
async def test_csv_import_and_webhook_pipeline(client: AsyncClient):
    token, org_id, user_id = await setup_org_and_auth(client, "pipeadmin@crm.io", "Data Pipeline Org")
    headers = {"Authorization": f"Bearer {token}", "X-Organization-Id": org_id}

    # 1. Test CSV Dry-Run (Valid & Invalid rows)
    csv_sample = (
        "name,industry,annual_revenue\n"
        "Vercel Inc,Technology,50000000\n"
        ",Finance,1000000\n"  # Invalid missing name
        "Supabase Inc,Cloud Database,20000000\n"
    )

    dry_run_res = await client.post(
        "/api/v1/data-pipeline/import/dry-run",
        headers=headers,
        json={
            "entity_type": "CUSTOMERS",
            "csv_content": csv_sample,
        },
    )
    assert dry_run_res.status_code == 200
    dry_data = dry_run_res.json()["data"]
    assert dry_data["total_rows"] == 3
    assert dry_data["valid_rows_count"] == 2
    assert dry_data["invalid_rows_count"] == 1
    assert len(dry_data["errors"]) == 1
    assert dry_data["errors"][0]["row_index"] == 2

    # 2. Test CSV Execution for Customers
    exec_res = await client.post(
        "/api/v1/data-pipeline/import/execute",
        headers=headers,
        json={
            "entity_type": "CUSTOMERS",
            "csv_content": csv_sample,
            "filename": "customers_q3.csv",
        },
    )
    assert exec_res.status_code == 201
    job = exec_res.json()["data"]
    assert job["status"] == "COMPLETED"
    assert job["imported_rows"] == 2
    assert job["failed_rows"] == 1

    # Verify Customers were inserted into database
    cust_res = await client.get("/api/v1/customers", headers=headers)
    custs = cust_res.json()["data"]
    cust_names = [c["name"] for c in custs]
    assert "Vercel Inc" in cust_names
    assert "Supabase Inc" in cust_names

    # 3. Test CSV Execution for Leads
    leads_csv = (
        "title,company_name,email,estimated_value\n"
        "CTO,Anthropic PBC,dario@anthropic.com,500000\n"
        "VP Eng,Scale AI,alex@scale.com,250000\n"
    )
    lead_import_res = await client.post(
        "/api/v1/data-pipeline/import/execute",
        headers=headers,
        json={
            "entity_type": "LEADS",
            "csv_content": leads_csv,
            "filename": "ai_leads.csv",
        },
    )
    assert lead_import_res.status_code == 201
    assert lead_import_res.json()["data"]["imported_rows"] == 2

    # 4. List Import Jobs History
    jobs_res = await client.get("/api/v1/data-pipeline/import/jobs", headers=headers)
    assert jobs_res.status_code == 200
    job_list = jobs_res.json()["data"]
    assert len(job_list) >= 2

    # 5. Test Webhook Subscriptions (Create & List)
    sub_res = await client.post(
        "/api/v1/data-pipeline/webhooks",
        headers=headers,
        json={
            "name": "Zapier Sync Endpoint",
            "target_url": "https://hooks.zapier.com/hooks/catch/12345/abcde",
            "events": ["customer.created", "lead.converted"],
        },
    )
    assert sub_res.status_code == 201
    sub_data = sub_res.json()["data"]
    assert sub_data["name"] == "Zapier Sync Endpoint"
    assert sub_data["secret"] is not None
    sub_id = sub_data["id"]

    subs_list_res = await client.get("/api/v1/data-pipeline/webhooks", headers=headers)
    assert subs_list_res.status_code == 200
    assert len(subs_list_res.json()["data"]) >= 1

    # 6. Test Webhook Dispatch & HMAC Signature Verification
    test_dispatch_res = await client.post(
        "/api/v1/data-pipeline/webhooks/test",
        headers=headers,
        json={
            "subscription_id": sub_id,
            "event_name": "customer.created",
            "sample_data": {"customer_name": "Vercel Inc", "customer_id": "cust-001"},
        },
    )
    assert test_dispatch_res.status_code == 200
    deliveries = test_dispatch_res.json()["data"]
    assert len(deliveries) >= 1
    deliv = deliveries[0]
    assert deliv["is_success"] is True
    assert "sha256=" in deliv["payload"]["signature_header"]

    # 7. Delete Webhook Subscription
    del_res = await client.delete(f"/api/v1/data-pipeline/webhooks/{sub_id}", headers=headers)
    assert del_res.status_code == 200
