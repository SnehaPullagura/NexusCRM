from typing import Optional
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.modules.white_label.models import WhiteLabelBranding


class WhiteLabelRepository:
    def __init__(self, session: AsyncSession):
        self.session = session

    async def get_by_org_id(self, org_id: str) -> Optional[WhiteLabelBranding]:
        stmt = select(WhiteLabelBranding).where(WhiteLabelBranding.organization_id == org_id)
        res = await self.session.execute(stmt)
        return res.scalar_one_or_none()

    async def save(self, brand: WhiteLabelBranding) -> WhiteLabelBranding:
        self.session.add(brand)
        await self.session.commit()
        await self.session.refresh(brand)
        return brand
