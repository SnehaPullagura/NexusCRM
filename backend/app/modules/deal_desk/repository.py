from typing import List, Optional
from sqlalchemy import desc, select
from sqlalchemy.ext.asyncio import AsyncSession
from app.modules.deal_desk.models import ApprovalStatus, DealDeskRequest


class DealDeskRepository:
    def __init__(self, session: AsyncSession):
        self.session = session

    async def list_requests(self, org_id: str, status: Optional[ApprovalStatus] = None) -> List[DealDeskRequest]:
        stmt = select(DealDeskRequest).where(DealDeskRequest.organization_id == org_id)
        if status:
            stmt = stmt.where(DealDeskRequest.status == status)
        stmt = stmt.order_by(desc(DealDeskRequest.created_at))
        res = await self.session.execute(stmt)
        return list(res.scalars().all())

    async def get_request_by_id(self, org_id: str, req_id: str) -> Optional[DealDeskRequest]:
        stmt = select(DealDeskRequest).where(
            DealDeskRequest.organization_id == org_id,
            DealDeskRequest.id == req_id,
        )
        res = await self.session.execute(stmt)
        return res.scalar_one_or_none()

    async def save_request(self, req: DealDeskRequest) -> DealDeskRequest:
        self.session.add(req)
        await self.session.commit()
        await self.session.refresh(req)
        return req
