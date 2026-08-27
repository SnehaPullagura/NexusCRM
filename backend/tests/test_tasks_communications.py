from datetime import datetime, timedelta, timezone
import pytest
from httpx import AsyncClient


async def setup_org_and_auth(client: AsyncClient, email: str, org_name: str) -> tuple[str, str]:
    reg_res = await client.post(
        "/api/v1/auth/register",
        json={
            "email": email,
            "password": "Password123!",
            "first_name": "Task",
            "last_name": "Manager",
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
async def test_task_lifecycle_and_activity_generation(client: AsyncClient):
    token, org_id = await setup_org_and_auth(client, "tasks@ops.io", "Ops Task Org")
    headers = {"Authorization": f"Bearer {token}", "X-Organization-Id": org_id}

    # 1. Create Customer
    cust_res = await client.post(
        "/api/v1/customers",
        headers=headers,
        json={"name": "Cyberdyne Systems", "annual_revenue": 500000.0},
    )
    cust_id = cust_res.json()["data"]["id"]

    # 2. Create Overdue Task
    past_due = (datetime.now(timezone.utc) - timedelta(days=2)).isoformat()
    task_payload = {
        "title": "Follow up on Enterprise Security Audit",
        "description": "Verify SOC2 Type II report deliverable with IT Security director",
        "task_type": "FOLLOW_UP",
        "priority": "URGENT",
        "due_date": past_due,
        "customer_id": cust_id,
    }
    create_task_res = await client.post("/api/v1/tasks", headers=headers, json=task_payload)
    assert create_task_res.status_code == 201
    task = create_task_res.json()["data"]
    task_id = task["id"]
    assert task["title"] == "Follow up on Enterprise Security Audit"
    assert task["is_overdue"] is True
    assert task["priority"] == "URGENT"

    # 3. Check Task Stats
    stats_res = await client.get("/api/v1/tasks/stats", headers=headers)
    assert stats_res.status_code == 200
    stats = stats_res.json()["data"]
    assert stats["overdue_tasks"] >= 1
    assert stats["high_priority_tasks"] >= 1

    # 4. Mark Task Completed
    complete_res = await client.patch(
        f"/api/v1/tasks/{task_id}/status",
        headers=headers,
        json={"status": "COMPLETED", "completion_notes": "Security clearance verified successfully."},
    )
    assert complete_res.status_code == 200
    completed_task = complete_res.json()["data"]
    assert completed_task["status"] == "COMPLETED"
    assert completed_task["completed_at"] is not None

    # 5. Verify Automatic Activity Generation in Unified Activity Stream
    timeline_res = await client.get(f"/api/v1/activities/customer/{cust_id}", headers=headers)
    assert timeline_res.status_code == 200
    timeline = timeline_res.json()["data"]
    task_activity = next((a for a in timeline if "Completed Task" in a["title"]), None)
    assert task_activity is not None
    assert task_activity["activity_type"] == "TASK"


@pytest.mark.asyncio
async def test_communications_templates_and_variable_interpolation(client: AsyncClient):
    token, org_id = await setup_org_and_auth(client, "comms@nexus.io", "Nexus Comms Org")
    headers = {"Authorization": f"Bearer {token}", "X-Organization-Id": org_id}

    # 1. List Templates (Auto-seeds defaults)
    tpl_res = await client.get("/api/v1/communications/templates", headers=headers)
    assert tpl_res.status_code == 200
    templates = tpl_res.json()["data"]
    assert len(templates) >= 3
    lead_followup_tpl = next(t for t in templates if "Inbound Lead" in t["name"])

    # 2. Preview Template with Dynamic Token Variables
    preview_res = await client.post(
        "/api/v1/communications/templates/preview",
        headers=headers,
        json={
            "template_id": lead_followup_tpl["id"],
            "variables": {
                "first_name": "Bruce",
                "company_name": "Wayne Enterprises",
                "topic": "Enterprise AI Automation",
                "sender_name": "Sarah Connor",
            },
        },
    )
    assert preview_res.status_code == 200
    preview = preview_res.json()["data"]
    assert "Thank you for reaching out to Wayne Enterprises, Bruce!" in preview["rendered_subject"]
    assert "Hi Bruce," in preview["rendered_body"]
    assert "Enterprise AI Automation" in preview["rendered_body"]
    assert "Sarah Connor" in preview["rendered_body"]
    assert "first_name" in preview["detected_variables"]

    # 3. Send / Log an Outbound Communication
    send_res = await client.post(
        "/api/v1/communications/send",
        headers=headers,
        json={
            "channel": "EMAIL",
            "recipient": "bruce@wayneenterprises.com",
            "subject": preview["rendered_subject"],
            "body": preview["rendered_body"],
            "template_id": lead_followup_tpl["id"],
        },
    )
    assert send_res.status_code == 201
    sent_msg = send_res.json()["data"]
    assert sent_msg["recipient"] == "bruce@wayneenterprises.com"
    assert sent_msg["channel"] == "EMAIL"
    assert sent_msg["status"] == "SENT"

    # 4. Check Communication Stats
    comms_stats_res = await client.get("/api/v1/communications/stats", headers=headers)
    assert comms_stats_res.status_code == 200
    stats = comms_stats_res.json()["data"]
    assert stats["total_messages"] >= 1
    assert stats["email_count"] >= 1
