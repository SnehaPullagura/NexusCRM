from typing import List, Optional
from sqlalchemy import desc, select
from sqlalchemy.ext.asyncio import AsyncSession
from app.modules.referrals.models import ReferralLedgerEntry


class ReferralRepository:
    def __init__(self, session: AsyncSession):
        self.session = session

    async def list_entries(self, org_id: str) -> List[ReferralLedgerEntry]:
        stmt = select(ReferralLedgerEntry).where(ReferralLedgerEntry.organization_id == org_id).order_by(desc(ReferralLedgerEntry.created_at))
        res = await self.session.execute(stmt)
        return list(res.scalars().all())

    async def save_entry(self, entry: ReferralLedgerEntry) -> ReferralLedgerEntry:
        self.session.add(entry)
        await self.session.commit()
        await self.session.refresh(entry)
        return entry
