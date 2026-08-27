from datetime import datetime, timedelta, timezone
import pytest
from httpx import AsyncClient


async def setup_org_and_auth(client: AsyncClient, email: str, org_name: str) -> tuple[str, str, str]:
    reg_res = await client.post(
        "/api/v1/auth/register",
        json={
            "email": email,
            "password": "Password123!",
            "first_name": "Calendar",
            "last_name": "Planner",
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
async def test_notifications_lifecycle_and_sla_scanner(client: AsyncClient):
    token, org_id, user_id = await setup_org_and_auth(client, "notif@crm.io", "Notification Org")
    headers = {"Authorization": f"Bearer {token}", "X-Organization-Id": org_id}

    # 1. Create a notification
    create_res = await client.post(
        "/api/v1/notifications",
        headers=headers,
        json={
            "user_id": user_id,
            "title": "Welcome to NexusCRM",
            "message": "Your enterprise organization workspace is ready.",
            "notification_type": "SYSTEM_ALERT",
        },
    )
    assert create_res.status_code == 201
    notif_id = create_res.json()["data"]["id"]

    # 2. Check stats (1 unread)
    stats_res = await client.get("/api/v1/notifications/stats", headers=headers)
    assert stats_res.status_code == 200
    assert stats_res.json()["data"]["unread_count"] == 1

    # 3. Mark specific notification as read
    read_res = await client.patch(f"/api/v1/notifications/{notif_id}/read", headers=headers)
    assert read_res.status_code == 200
    assert read_res.json()["data"]["is_read"] is True

    # 4. Check stats again (0 unread)
    stats_res2 = await client.get("/api/v1/notifications/stats", headers=headers)
    assert stats_res2.json()["data"]["unread_count"] == 0

    # 5. Create an overdue task to trigger SLA scanner
    cust_res = await client.post(
        "/api/v1/customers",
        headers=headers,
        json={"name": "Acme Aerospace", "annual_revenue": 1200000.0},
    )
    cust_id = cust_res.json()["data"]["id"]

    past_date = (datetime.now(timezone.utc) - timedelta(days=2)).isoformat()
    await client.post(
        "/api/v1/tasks",
        headers=headers,
        json={
            "title": "Overdue Security Review",
            "priority": "URGENT",
            "task_type": "REVIEW",
            "customer_id": cust_id,
            "due_date": past_date,
        },
    )

    # 6. Run SLA Alert Scanner
    sla_res = await client.post("/api/v1/notifications/generate-sla-alerts", headers=headers)
    assert sla_res.status_code == 200
    assert sla_res.json()["data"]["alerts_generated"] >= 1

    # 7. Check unread count is updated
    stats_res3 = await client.get("/api/v1/notifications/stats", headers=headers)
    assert stats_res3.json()["data"]["unread_count"] >= 1

    # 8. Mark all as read
    mark_all_res = await client.post("/api/v1/notifications/mark-all-read", headers=headers)
    assert mark_all_res.status_code == 200
    assert mark_all_res.json()["data"]["marked_read_count"] >= 1


@pytest.mark.asyncio
async def test_calendar_scheduling_and_aggregation(client: AsyncClient):
    token, org_id, user_id = await setup_org_and_auth(client, "cal@crm.io", "Calendar Org")
    headers = {"Authorization": f"Bearer {token}", "X-Organization-Id": org_id}

    # 1. Create Customer
    cust_res = await client.post(
        "/api/v1/customers",
        headers=headers,
        json={"name": "Hooli Enterprise", "annual_revenue": 5000000.0},
    )
    cust_id = cust_res.json()["data"]["id"]

    # 2. Schedule Meeting via Calendar endpoint
    future_date = (datetime.now(timezone.utc) + timedelta(days=3)).isoformat()
    sched_res = await client.post(
        "/api/v1/calendar/schedule",
        headers=headers,
        json={
            "title": "Platform Product Demo & Contract Review",
            "activity_type": "MEETING",
            "start_time": future_date,
            "duration_minutes": 45,
            "customer_id": cust_id,
            "description": "Executive review with Gavin Belson",
            "meeting_link": "https://meet.google.com/nex-crm-demo",
        },
    )
    assert sched_res.status_code == 201
    assert sched_res.json()["data"]["title"] == "Platform Product Demo & Contract Review"

    # 3. Create a Task due in future
    task_due = (datetime.now(timezone.utc) + timedelta(days=5)).isoformat()
    await client.post(
        "/api/v1/tasks",
        headers=headers,
        json={
            "title": "Send Master Services Agreement",
            "priority": "HIGH",
            "task_type": "REVIEW",
            "customer_id": cust_id,
            "due_date": task_due,
        },
    )

    # 4. Fetch Calendar Events
    cal_res = await client.get("/api/v1/calendar/events", headers=headers)
    assert cal_res.status_code == 200
    events = cal_res.json()["data"]
    assert len(events) >= 2

    event_titles = [e["title"] for e in events]
    assert any("Platform Product Demo" in t for t in event_titles)
    assert any("Send Master Services Agreement" in t for t in event_titles)
