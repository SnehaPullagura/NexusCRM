#!/usr/bin/env python3
"""
NexusCRM Enterprise Multi-Tenant Demo Data Generator
"""
import sys
import json
import urllib.request
import urllib.error

BASE_URL = "http://localhost:8000/api/v1"


def post_json(url: str, payload: dict, token: str = None, org_id: str = None) -> dict:
    data = json.dumps(payload).encode()
    headers = {"Content-Type": "application/json"}
    if token:
        headers["Authorization"] = f"Bearer {token}"
    if org_id:
        headers["X-Organization-Id"] = org_id

    req = urllib.request.Request(url, data=data, headers=headers)
    with urllib.request.urlopen(req) as resp:
        return json.loads(resp.read().decode())


def main():
    print("=" * 60)
    print(" 🚀 NexusCRM Demo Environment Provisioner & Data Seeder")
    print("=" * 60)

    # 1. Register Demo User
    print(" [1/5] Registering enterprise administrator...")
    auth_payload = {
        "email": "demo.admin@nexusenterprise.com",
        "password": "Password123!",
        "first_name": "Alexander",
        "last_name": "Vance",
    }
    try:
        auth_res = post_json(f"{BASE_URL}/auth/register", auth_payload)
    except Exception:
        # Fallback to login if already registered
        auth_res = post_json(f"{BASE_URL}/auth/login", {"email": auth_payload["email"], "password": auth_payload["password"]})

    token = auth_res["data"]["access_token"]

    # 2. Create Organization
    print(" [2/5] Provisioning multi-tenant organization...")
    org_res = post_json(f"{BASE_URL}/organizations", {"name": "Apex Global Technologies"}, token=token)
    org_id = org_res["data"]["id"]

    # 3. Create Custom Fields
    print(" [3/5] Extending schema with dynamic custom fields...")
    post_json(
        f"{BASE_URL}/custom-fields/definitions",
        {
            "entity_type": "CUSTOMER",
            "field_key": "contract_sla_tier",
            "label": "Contract SLA Tier",
            "field_type": "SELECT",
            "options": ["TIER_1_PLATINUM", "TIER_2_GOLD", "TIER_3_SILVER"],
            "default_value": "TIER_1_PLATINUM",
        },
        token=token,
        org_id=org_id,
    )

    # 4. Seed Enterprise Customers
    print(" [4/5] Seeding Tier-1 enterprise accounts...")
    accounts = [
        {"name": "Stark Industries Global", "email": "contracts@starkindustries.com", "annual_revenue": 5000000.0, "tier": "ENTERPRISE"},
        {"name": "Wayne Enterprises Tech", "email": "procurement@waynecorp.com", "annual_revenue": 8500000.0, "tier": "ENTERPRISE"},
        {"name": "Cyberdyne Systems AI", "email": "licensing@cyberdyne.io", "annual_revenue": 2200000.0, "tier": "GROWTH"},
    ]
    for acc in accounts:
        post_json(f"{BASE_URL}/customers", acc, token=token, org_id=org_id)

    # 5. Seed Leads & Deals
    print(" [5/5] Seeding high-conversion sales leads...")
    leads = [
        {"first_name": "Sarah", "last_name": "Connor", "email": "sarah@cyberdyne.io", "company_name": "Cyberdyne Systems AI", "estimated_budget": 450000.0},
        {"first_name": "Bruce", "last_name": "Wayne", "email": "bruce@waynecorp.com", "company_name": "Wayne Enterprises Tech", "estimated_budget": 1200000.0},
    ]
    for lead in leads:
        post_json(f"{BASE_URL}/leads", lead, token=token, org_id=org_id)

    print("-" * 60)
    print(" ✨ Demo dataset provisioned successfully! Ready for presentation.")
    print("=" * 60)


if __name__ == "__main__":
    main()
