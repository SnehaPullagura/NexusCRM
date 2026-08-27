from typing import List, Optional
from sqlalchemy import desc, select
from sqlalchemy.ext.asyncio import AsyncSession
from app.modules.webhooks.models import WebhookDeliveryLog, WebhookSubscription


class WebhookRepository:
    def __init__(self, session: AsyncSession):
        self.session = session

    async def list_subscriptions(self, org_id: str) -> List[WebhookSubscription]:
        stmt = select(WebhookSubscription).where(WebhookSubscription.organization_id == org_id).order_by(desc(WebhookSubscription.created_at))
        res = await self.session.execute(stmt)
        return list(res.scalars().all())

    async def get_subscription_by_id(self, org_id: str, sub_id: str) -> Optional[WebhookSubscription]:
        stmt = select(WebhookSubscription).where(
            WebhookSubscription.organization_id == org_id,
            WebhookSubscription.id == sub_id,
        )
        res = await self.session.execute(stmt)
        return res.scalar_one_or_none()

    async def save_subscription(self, sub: WebhookSubscription) -> WebhookSubscription:
        self.session.add(sub)
        await self.session.commit()
        await self.session.refresh(sub)
        return sub

    async def delete_subscription(self, sub: WebhookSubscription) -> None:
        await self.session.delete(sub)
        await self.session.commit()

    async def log_delivery(self, log: WebhookDeliveryLog) -> WebhookDeliveryLog:
        self.session.add(log)
        await self.session.commit()
        await self.session.refresh(log)
        return log

    async def list_deliveries(self, org_id: str, limit: int = 50) -> List[WebhookDeliveryLog]:
        stmt = select(WebhookDeliveryLog).where(WebhookDeliveryLog.organization_id == org_id).order_by(desc(WebhookDeliveryLog.delivered_at)).limit(limit)
        res = await self.session.execute(stmt)
        return list(res.scalars().all())
