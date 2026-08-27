from typing import List, Optional
from sqlalchemy import desc, select
from sqlalchemy.ext.asyncio import AsyncSession
from app.modules.pricebooks.models import Pricebook, PricebookEntry


class PricebookRepository:
    def __init__(self, session: AsyncSession):
        self.session = session

    async def list_pricebooks(self, org_id: str) -> List[Pricebook]:
        stmt = select(Pricebook).where(Pricebook.organization_id == org_id).order_by(desc(Pricebook.is_standard), Pricebook.name)
        res = await self.session.execute(stmt)
        return list(res.scalars().all())

    async def get_pricebook_by_id(self, org_id: str, pb_id: str) -> Optional[Pricebook]:
        stmt = select(Pricebook).where(
            Pricebook.organization_id == org_id,
            Pricebook.id == pb_id,
        )
        res = await self.session.execute(stmt)
        return res.scalar_one_or_none()

    async def save_pricebook(self, pb: Pricebook) -> Pricebook:
        self.session.add(pb)
        await self.session.commit()
        await self.session.refresh(pb)
        return pb

    async def delete_pricebook(self, pb: Pricebook) -> None:
        await self.session.delete(pb)
        await self.session.commit()

    async def list_entries(self, pricebook_id: str) -> List[PricebookEntry]:
        stmt = select(PricebookEntry).where(PricebookEntry.pricebook_id == pricebook_id)
        res = await self.session.execute(stmt)
        return list(res.scalars().all())

    async def save_entry(self, entry: PricebookEntry) -> PricebookEntry:
        self.session.add(entry)
        await self.session.commit()
        await self.session.refresh(entry)
        return entry
