from typing import List, Optional
from sqlalchemy import desc, select
from sqlalchemy.ext.asyncio import AsyncSession
from app.modules.event_store.models import DomainEventRecord, EventStreamType


class EventStoreRepository:
    def __init__(self, session: AsyncSession):
        self.session = session

    async def list_events(
        self,
        org_id: str,
        stream_type: Optional[EventStreamType] = None,
        aggregate_id: Optional[str] = None,
    ) -> List[DomainEventRecord]:
        stmt = select(DomainEventRecord).where(DomainEventRecord.organization_id == org_id)
        if stream_type:
            stmt = stmt.where(DomainEventRecord.stream_type == stream_type)
        if aggregate_id:
            stmt = stmt.where(DomainEventRecord.aggregate_id == aggregate_id)
        stmt = stmt.order_by(desc(DomainEventRecord.occurred_at))
        res = await self.session.execute(stmt)
        return list(res.scalars().all())

    async def save_event(self, event: DomainEventRecord) -> DomainEventRecord:
        self.session.add(event)
        await self.session.commit()
        await self.session.refresh(event)
        return event
