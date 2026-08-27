from typing import List, Optional
from sqlalchemy import desc, select
from sqlalchemy.ext.asyncio import AsyncSession
from app.modules.telephony.models import CallSession


class TelephonyRepository:
    def __init__(self, session: AsyncSession):
        self.session = session

    async def list_calls(
        self,
        org_id: str,
        customer_id: Optional[str] = None,
        limit: int = 50,
    ) -> List[CallSession]:
        stmt = select(CallSession).where(CallSession.organization_id == org_id)
        if customer_id:
            stmt = stmt.where(CallSession.customer_id == customer_id)
        stmt = stmt.order_by(desc(CallSession.started_at)).limit(limit)
        res = await self.session.execute(stmt)
        return list(res.scalars().all())

    async def get_call_by_id(self, org_id: str, call_id: str) -> Optional[CallSession]:
        stmt = select(CallSession).where(
            CallSession.organization_id == org_id,
            CallSession.id == call_id,
        )
        res = await self.session.execute(stmt)
        return res.scalar_one_or_none()

    async def save_call(self, call: CallSession) -> CallSession:
        self.session.add(call)
        await self.session.commit()
        await self.session.refresh(call)
        return call
