from typing import List, Optional
from sqlalchemy import desc, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload
from app.modules.data_pipeline.models import (
    ImportJob,
    ImportJobStatus,
    WebhookDelivery,
    WebhookSubscription,
)


class ImportJobRepository:
    def __init__(self, session: AsyncSession):
        self.session = session

    async def create(self, job: ImportJob) -> ImportJob:
        self.session.add(job)
        await self.session.commit()
        await self.session.refresh(job)
        return job

    async def get_by_id(self, job_id: str, organization_id: str) -> Optional[ImportJob]:
        query = select(ImportJob).where(
            ImportJob.id == job_id,
            ImportJob.organization_id == organization_id,
        )
        res = await self.session.execute(query)
        return res.scalar_one_or_none()

    async def list_by_org(self, organization_id: str, limit: int = 50) -> List[ImportJob]:
        query = (
            select(ImportJob)
            .where(ImportJob.organization_id == organization_id)
            .order_by(desc(ImportJob.created_at))
            .limit(limit)
        )
        res = await self.session.execute(query)
        return list(res.scalars().all())


class WebhookSubscriptionRepository:
    def __init__(self, session: AsyncSession):
        self.session = session

    async def create(self, sub: WebhookSubscription) -> WebhookSubscription:
        self.session.add(sub)
        await self.session.commit()
        await self.session.refresh(sub)
        return sub

    async def get_by_id(self, sub_id: str, organization_id: str) -> Optional[WebhookSubscription]:
        query = select(WebhookSubscription).where(
            WebhookSubscription.id == sub_id,
            WebhookSubscription.organization_id == organization_id,
        )
        res = await self.session.execute(query)
        return res.scalar_one_or_none()

    async def list_by_org(self, organization_id: str) -> List[WebhookSubscription]:
        query = (
            select(WebhookSubscription)
            .where(WebhookSubscription.organization_id == organization_id)
            .order_by(desc(WebhookSubscription.created_at))
        )
        res = await self.session.execute(query)
        return list(res.scalars().all())

    async def delete(self, sub: WebhookSubscription) -> None:
        await self.session.delete(sub)
        await self.session.commit()


class WebhookDeliveryRepository:
    def __init__(self, session: AsyncSession):
        self.session = session

    async def create(self, delivery: WebhookDelivery) -> WebhookDelivery:
        self.session.add(delivery)
        await self.session.commit()
        await self.session.refresh(delivery)
        return delivery

    async def list_by_subscription(self, subscription_id: str, limit: int = 20) -> List[WebhookDelivery]:
        query = (
            select(WebhookDelivery)
            .where(WebhookDelivery.subscription_id == subscription_id)
            .order_by(desc(WebhookDelivery.created_at))
            .limit(limit)
        )
        res = await self.session.execute(query)
        return list(res.scalars().all())
