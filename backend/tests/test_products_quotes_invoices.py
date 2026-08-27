import pytest
from httpx import AsyncClient


async def setup_org_and_auth(client: AsyncClient, email: str, org_name: str) -> tuple[str, str]:
    reg_res = await client.post(
        "/api/v1/auth/register",
        json={
            "email": email,
            "password": "Password123!",
            "first_name": "Finance",
            "last_name": "Director",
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
async def test_products_quotes_and_invoices_lifecycle(client: AsyncClient):
    token, org_id = await setup_org_and_auth(client, "cfo@acmefinance.io", "Acme Finance Corp")
    headers = {"Authorization": f"Bearer {token}", "X-Organization-Id": org_id}

    # 1. Product Catalog Listing & Auto-seeding
    prod_list_res = await client.get("/api/v1/products", headers=headers)
    assert prod_list_res.status_code == 200
    products = prod_list_res.json()["data"]
    assert len(products) >= 5
    core_prod = next(p for p in products if "Core" in p["name"])
    seat_prod = next(p for p in products if "Seat" in p["name"])

    # 2. Create Customer
    cust_res = await client.post(
        "/api/v1/customers",
        headers=headers,
        json={"name": "Stark Industries", "annual_revenue": 1000000.0},
    )
    cust_id = cust_res.json()["data"]["id"]

    # 3. Create CPQ Multi-Line Item Quote
    # Line 1: 1 Core @ 24,000 with 10% line discount = 21,600
    # Line 2: 10 Seats @ 1,200 with 0% line discount = 12,000
    # Subtotal = 21,600 + 12,000 = 33,600
    # Overall Discount = 5% of 33,600 = 1,680 (Taxable = 31,920)
    # Tax Rate = 10% of 31,920 = 3,192
    # Total = 31,920 + 3,192 = 35,112.0
    quote_payload = {
        "title": "Enterprise Modernization Agreement",
        "customer_id": cust_id,
        "discount_percentage": 5.0,
        "tax_percentage": 10.0,
        "items": [
            {
                "product_id": core_prod["id"],
                "description": "Core Platform Tenant",
                "quantity": 1,
                "unit_price": 24000.0,
                "discount_percentage": 10.0,
            },
            {
                "product_id": seat_prod["id"],
                "description": "10 Pro User Seats",
                "quantity": 10,
                "unit_price": 1200.0,
                "discount_percentage": 0.0,
            },
        ],
    }
    create_q_res = await client.post("/api/v1/quotes", headers=headers, json=quote_payload)
    assert create_q_res.status_code == 201
    quote = create_q_res.json()["data"]
    quote_id = quote["id"]
    assert quote["subtotal"] == 33600.0
    assert quote["discount_amount"] == 1680.0
    assert quote["tax_amount"] == 3192.0
    assert quote["total_amount"] == 35112.0
    assert quote["status"] == "DRAFT"
    assert quote["quote_number"].startswith("Q-")

    # 4. Advance Quote to ACCEPTED
    status_res = await client.patch(
        f"/api/v1/quotes/{quote_id}/status",
        headers=headers,
        json={"status": "ACCEPTED"},
    )
    assert status_res.status_code == 200
    assert status_res.json()["data"]["status"] == "ACCEPTED"

    # 5. Check Quote Stats
    q_stats_res = await client.get("/api/v1/quotes/stats", headers=headers)
    assert q_stats_res.status_code == 200
    q_stats = q_stats_res.json()["data"]
    assert q_stats["accepted_quotes"] >= 1
    assert q_stats["accepted_revenue"] == 35112.0

    # 6. Generate Invoice from Accepted Quote (1-Click)
    inv_from_q_res = await client.post(
        f"/api/v1/invoices/from-quote/{quote_id}",
        headers=headers,
    )
    assert inv_from_q_res.status_code == 201
    invoice = inv_from_q_res.json()["data"]
    invoice_id = invoice["id"]
    assert invoice["invoice_number"].startswith("INV-")
    assert invoice["total_amount"] == 35112.0
    assert invoice["amount_due"] == 35112.0
    assert invoice["amount_paid"] == 0.0
    assert invoice["status"] == "SENT"
    assert len(invoice["items"]) == 2

    # 7. Record Partial Payment ($15,000)
    pay_res = await client.post(
        f"/api/v1/invoices/{invoice_id}/payments",
        headers=headers,
        json={"amount": 15000.0, "payment_reference": "WIRE-889012"},
    )
    assert pay_res.status_code == 200
    partially_paid = pay_res.json()["data"]
    assert partially_paid["amount_paid"] == 15000.0
    assert partially_paid["amount_due"] == 20112.0
    assert partially_paid["status"] == "PARTIALLY_PAID"

    # 8. Record Final Balance Payment ($20,112)
    final_pay_res = await client.post(
        f"/api/v1/invoices/{invoice_id}/payments",
        headers=headers,
        json={"amount": 20112.0, "payment_reference": "WIRE-889099"},
    )
    assert final_pay_res.status_code == 200
    fully_paid = final_pay_res.json()["data"]
    assert fully_paid["amount_paid"] == 35112.0
    assert fully_paid["amount_due"] == 0.0
    assert fully_paid["status"] == "PAID"
    assert fully_paid["paid_at"] is not None

    # 9. Check Invoice Stats
    inv_stats_res = await client.get("/api/v1/invoices/stats", headers=headers)
    assert inv_stats_res.status_code == 200
    inv_stats = inv_stats_res.json()["data"]
    assert inv_stats["total_invoiced_amount"] == 35112.0
    assert inv_stats["total_collected_amount"] == 35112.0
    assert inv_stats["paid_invoices_count"] >= 1

    # 10. Verify Touchpoint stream in Customer Timeline
    timeline_res = await client.get(f"/api/v1/activities/customer/{cust_id}", headers=headers)
    assert timeline_res.status_code == 200
    timeline = timeline_res.json()["data"]
    assert any("Quote" in a["title"] for a in timeline)
    assert any("Payment Received" in a["title"] for a in timeline)
