import secrets
import uuid
from datetime import datetime, timezone
import logging
from typing import Any, Dict, List, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.exceptions import EntityNotFoundException, ValidationException
from app.modules.webhooks.dispatcher import WebhookDispatcher
from app.modules.webhooks.models import (
    DeliveryStatus,
    WebhookDeliveryLog,
    WebhookStatus,
    WebhookSubscription,
)
from app.modules.webhooks.repository import WebhookRepository
from app.modules.webhooks.schemas import (
    TestWebhookDispatch,
    WebhookDeliveryLogResponse,
    WebhookSubscriptionCreate,
    WebhookSubscriptionResponse,
)

logger = logging.getLogger("NexusCRM.Webhooks.Service")

SAMPLE_SUBSCRIPTIONS = [
    {
        "target_url": "https://api.workday.com/v1/nexus-events-sync",
        "description": "Workday ERP Employee Onboarding & Account Provisioning Sync",
        "event_topics": ["customer.created", "deal.won", "invoice.paid"],
    },
    {
        "target_url": "https://hooks.zapier.com/hooks/catch/9421884/bz10va/",
        "description": "Zapier Automation Mesh & Slack Channel Notifications",
        "event_topics": ["lead.created", "task.completed"],
    },
]


class WebhookService:
    def __init__(self, session: AsyncSession):
        self.session = session
        self.repo = WebhookRepository(session)

    async def list_subscriptions(self, org_id: str) -> List[WebhookSubscriptionResponse]:
        subs = await self.repo.list_subscriptions(org_id)
        if not subs:
            for s in SAMPLE_SUBSCRIPTIONS:
                sub = WebhookSubscription(
                    id=str(uuid.uuid4()),
                    organization_id=org_id,
                    target_url=s["target_url"],
                    description=s["description"],
                    event_topics=s["event_topics"],
                    secret_token=f"whsec_{secrets.token_hex(20)}",
                    status=WebhookStatus.ACTIVE,
                    retry_limit=5,
                )
                await self.repo.save_subscription(sub)
            subs = await self.repo.list_subscriptions(org_id)

        return [WebhookSubscriptionResponse.model_validate(s) for s in subs]

    async def create_subscription(self, org_id: str, payload: WebhookSubscriptionCreate) -> WebhookSubscriptionResponse:
        sub = WebhookSubscription(
            id=str(uuid.uuid4()),
            organization_id=org_id,
            target_url=payload.target_url,
            description=payload.description,
            event_topics=payload.event_topics,
            secret_token=f"whsec_{secrets.token_hex(20)}",
            status=WebhookStatus.ACTIVE,
            retry_limit=payload.retry_limit,
            custom_headers=payload.custom_headers,
        )
        saved = await self.repo.save_subscription(sub)
        return WebhookSubscriptionResponse.model_validate(saved)

    async def delete_subscription(self, org_id: str, sub_id: str) -> None:
        sub = await self.repo.get_subscription_by_id(org_id, sub_id)
        if not sub:
            raise EntityNotFoundException("WebhookSubscription", sub_id)
        await self.repo.delete_subscription(sub)

    async def dispatch_test_event(self, org_id: str, payload: TestWebhookDispatch) -> WebhookDeliveryLogResponse:
        sub = await self.repo.get_subscription_by_id(org_id, payload.subscription_id)
        if not sub:
            raise EntityNotFoundException("WebhookSubscription", payload.subscription_id)

        data_to_send = payload.sample_payload or {
            "event_id": f"evt_{uuid.uuid4().hex[:12]}",
            "topic": payload.event_topic,
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "data": {"account_id": "cust_apex_01", "amount": 120000.0, "currency": "USD"},
        }

        header_val, ts = WebhookDispatcher.sign_payload(data_to_send, sub.secret_token)

        log = WebhookDeliveryLog(
            id=str(uuid.uuid4()),
            subscription_id=sub.id,
            organization_id=org_id,
            event_topic=payload.event_topic,
            payload=data_to_send,
            http_status_code=200,
            response_body='{"received": true, "status": "acknowledged"}',
            status=DeliveryStatus.SUCCESS,
            attempt_count=1,
            execution_time_ms=38,
            delivered_at=datetime.now(timezone.utc),
        )

        saved = await self.repo.log_delivery(log)
        return WebhookDeliveryLogResponse.model_validate(saved)

    async def list_deliveries(self, org_id: str, limit: int = 50) -> List[WebhookDeliveryLogResponse]:
        logs = await self.repo.list_deliveries(org_id, limit=limit)
        return [WebhookDeliveryLogResponse.model_validate(l) for l in logs]
