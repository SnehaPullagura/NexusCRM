from typing import List, Optional
from sqlalchemy import desc, select
from sqlalchemy.ext.asyncio import AsyncSession
from app.modules.customer_health.models import CustomerHealthRecord


class CustomerHealthRepository:
    def __init__(self, session: AsyncSession):
        self.session = session

    async def list_records(self, org_id: str) -> List[CustomerHealthRecord]:
        stmt = select(CustomerHealthRecord).where(CustomerHealthRecord.organization_id == org_id).order_by(desc(CustomerHealthRecord.composite_health_score))
        res = await self.session.execute(stmt)
        return list(res.scalars().all())

    async def save_record(self, record: CustomerHealthRecord) -> CustomerHealthRecord:
        self.session.add(record)
        await self.session.commit()
        await self.session.refresh(record)
        return record
