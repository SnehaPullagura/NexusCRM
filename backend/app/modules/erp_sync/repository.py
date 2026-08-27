from typing import List, Optional
from sqlalchemy import desc, select
from sqlalchemy.ext.asyncio import AsyncSession
from app.modules.erp_sync.models import ErpJournalEntry


class ErpSyncRepository:
    def __init__(self, session: AsyncSession):
        self.session = session

    async def list_entries(self, org_id: str) -> List[ErpJournalEntry]:
        stmt = select(ErpJournalEntry).where(ErpJournalEntry.organization_id == org_id).order_by(desc(ErpJournalEntry.synced_at))
        res = await self.session.execute(stmt)
        return list(res.scalars().all())

    async def save_entry(self, entry: ErpJournalEntry) -> ErpJournalEntry:
        self.session.add(entry)
        await self.session.commit()
        await self.session.refresh(entry)
        return entry
