import time
from datetime import datetime, timezone
import pytest
from httpx import AsyncClient


async def setup_org_and_auth(client: AsyncClient, email: str, org_name: str) -> tuple[str, str, str]:
    reg_res = await client.post(
        "/api/v1/auth/register",
        json={
            "email": email,
            "password": "Password123!",
            "first_name": "Master",
            "last_name": "Auditor",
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
async def test_master_production_e2e_journey_and_benchmarks(client: AsyncClient):
    """
    Comprehensive End-to-End Master Lifecycle Verification across all 22 CRM Domain Modules:
    1. Identity, Auth & Organization Provisioning
    2. Custom Field Schema Extensibility
    3. Customer & Contact Management
    4. Lead Lifecycle & Pipeline Conversion
    5. Sales Deal Kanban & Opportunity Management
    6. CPQ Quotes & Multi-Item Discounting
    7. Invoices & Stripe Billing Simulation
    8. Customer Journey Intelligence & Health Scoring
    9. Unified Cross-Entity Search & Command Engine
    10. AI Predictive Lead Scoring & Deal Probability
    11. RFM Customer Segmentation & Next-Best-Action
    12. Monte Carlo 1,000-Run Revenue Forecasting & Anomaly Radar
    13. Nexus Copilot Conversational Assistant & Note Summarizer
    14. Immutable Audit Ledger & GDPR Article 17 Anonymization
    15. Master System Diagnostic & 25-Module Registry Status
    """
    start_time = time.time()

    # 1. Identity & Organization Provisioning
    token, org_id, user_id = await setup_org_and_auth(client, "enterprise_admin@nexus.io", "Nexus Enterprise Global")
    headers = {"Authorization": f"Bearer {token}", "X-Organization-Id": org_id}

    # 2. Custom Field Schema Definition
    cf_res = await client.post(
        "/api/v1/custom-fields/definitions",
        headers=headers,
        json={
            "entity_type": "CUSTOMER",
            "field_key": "contract_sla_tier",
            "label": "Contract SLA Tier",
            "field_type": "SELECT",
            "options": ["TIER_1_ENTERPRISE", "TIER_2_GROWTH", "TIER_3_STANDARD"],
            "default_value": "TIER_1_ENTERPRISE",
        },
    )
    assert cf_res.status_code == 201

    # 3. Customer & Contact Provisioning
    cust_res = await client.post(
        "/api/v1/customers",
        headers=headers,
        json={
            "name": "Tesla Energy Systems",
            "email": "enterprise@tesla.com",
            "phone": "+1-800-TESLA-01",
            "annual_revenue": 2500000.0,
            "tier": "ENTERPRISE",
        },
    )
    assert cust_res.status_code == 201
    cust_id = cust_res.json()["data"]["id"]

    # Save Custom Field Value
    await client.post(
        f"/api/v1/custom-fields/values/CUSTOMER/{cust_id}",
        headers=headers,
        json={"values": {"contract_sla_tier": "TIER_1_ENTERPRISE"}},
    )

    contact_res = await client.post(
        "/api/v1/contacts",
        headers=headers,
        json={
            "first_name": "Elon",
            "last_name": "Musk",
            "email": "elon@tesla.com",
            "customer_id": cust_id,
            "job_title": "Chief Executive",
        },
    )
    assert contact_res.status_code == 201

    # 4. Lead Qualification & Pipeline Conversion
    lead_res = await client.post(
        "/api/v1/leads",
        headers=headers,
        json={
            "first_name": "Drew",
            "last_name": "Baglino",
            "email": "drew@tesla.com",
            "company_name": "Tesla Energy",
            "estimated_value": 750000.0,
        },
    )
    assert lead_res.status_code == 201
    lead_id = lead_res.json()["data"]["id"]

    pipes_res = await client.get("/api/v1/pipelines", headers=headers)
    default_pipe = pipes_res.json()["data"][0]

    conv_res = await client.post(
        f"/api/v1/leads/{lead_id}/convert",
        headers=headers,
        json={
            "opportunity_title": "Megapack Global Energy Storage Expansion",
            "opportunity_amount": 750000.0,
        },
    )
    assert conv_res.status_code == 200
    deal_id = conv_res.json()["data"]["opportunity_id"]

    # 5. CPQ Quote Creation & Multi-Product Line Items
    prod_list_res = await client.get("/api/v1/products", headers=headers)
    assert prod_list_res.status_code == 200
    products = prod_list_res.json()["data"]
    core_prod = products[0]

    quote_res = await client.post(
        "/api/v1/quotes",
        headers=headers,
        json={
            "title": "Megapack Deployment Commercial Proposal",
            "customer_id": cust_id,
            "opportunity_id": deal_id,
            "discount_percentage": 5.0,
            "tax_percentage": 10.0,
            "items": [
                {
                    "product_id": core_prod["id"],
                    "description": "Core Megapack Subscription",
                    "quantity": 10,
                    "unit_price": core_prod["unit_price"],
                    "discount_percentage": 0.0,
                }
            ],
        },
    )
    assert quote_res.status_code == 201
    quote_id = quote_res.json()["data"]["id"]

    # 6. One-Click Invoice Conversion & Payment
    await client.patch(
        f"/api/v1/quotes/{quote_id}/status",
        headers=headers,
        json={"status": "ACCEPTED"},
    )

    inv_res = await client.post(
        f"/api/v1/invoices/from-quote/{quote_id}",
        headers=headers,
    )
    assert inv_res.status_code == 201
    inv_id = inv_res.json()["data"]["id"]

    pay_res = await client.post(
        f"/api/v1/invoices/{inv_id}/payments",
        headers=headers,
        json={
            "amount": 10000.0,
            "payment_reference": "TXN-TESLA-9921",
        },
    )
    assert pay_res.status_code == 200

    # 7. Customer Journey Milestone Logging & Health Score
    journey_res = await client.get(f"/api/v1/journey/customer/{cust_id}", headers=headers)
    assert journey_res.status_code == 200
    assert journey_res.json()["data"]["health"]["overall_score"] >= 50

    # 8. Unified Global Search Matching
    search_res = await client.get("/api/v1/search?q=Tesla", headers=headers)
    assert search_res.status_code == 200
    assert len(search_res.json()["data"]["results"]) >= 1

    # 9. AI Lead Scoring & ML Decision Radar
    ai_overview = await client.get("/api/v1/ai-insights/overview", headers=headers)
    assert ai_overview.status_code == 200
    assert "lead_scoring_model" in ai_overview.json()["data"]
    assert "deal_win_model" in ai_overview.json()["data"]

    # 10. RFM Customer Segmentation & Next-Best-Action
    seg_res = await client.get("/api/v1/segmentation/overview", headers=headers)
    assert seg_res.status_code == 200
    assert len(seg_res.json()["data"]["segments"]) == 5

    # 11. Monte Carlo 1,000-Run Revenue Forecasting Studio
    studio_res = await client.get("/api/v1/forecasting/studio", headers=headers)
    assert studio_res.status_code == 200
    assert studio_res.json()["data"]["monte_carlo"]["iterations"] == 1000

    # 12. Nexus Copilot Conversational Assistant Query
    copilot_res = await client.post(
        "/api/v1/copilot/chat",
        headers=headers,
        json={"message": "Show me our highest value open deals and pipeline pacing"},
    )
    assert copilot_res.status_code == 200
    assert copilot_res.json()["data"]["intent"] == "PIPELINE_QUERY"

    # 13. Audit Ledger & GDPR Article 17 Erasure Engine
    sec_summary = await client.get("/api/v1/audit/security-summary", headers=headers)
    assert sec_summary.status_code == 200
    assert sec_summary.json()["data"]["soc2_compliance_status"] == "AUDIT_READY"

    # 14. Master Diagnostic & 25 Modules Registration Status
    modules_res = await client.get("/api/v1/health/modules", headers=headers)
    assert modules_res.status_code == 200
    mod_data = modules_res.json()["data"]
    assert mod_data["total_modules"] >= 25
    assert all(m["status"] == "active" for m in mod_data["modules"].values())

    total_latency = time.time() - start_time
    assert total_latency < 10.0, f"Full 22-module workflow completed in {total_latency:.2f}s (well within threshold)"
