from typing import List, Optional
from sqlalchemy import desc, select
from sqlalchemy.ext.asyncio import AsyncSession
from app.modules.territory_planning.models import TerritoryQuotaPlan


class TerritoryPlanningRepository:
    def __init__(self, session: AsyncSession):
        self.session = session

    async def list_plans(self, org_id: str) -> List[TerritoryQuotaPlan]:
        stmt = select(TerritoryQuotaPlan).where(TerritoryQuotaPlan.organization_id == org_id).order_by(desc(TerritoryQuotaPlan.fiscal_year))
        res = await self.session.execute(stmt)
        return list(res.scalars().all())

    async def get_plan_by_id(self, org_id: str, plan_id: str) -> Optional[TerritoryQuotaPlan]:
        stmt = select(TerritoryQuotaPlan).where(
            TerritoryQuotaPlan.organization_id == org_id,
            TerritoryQuotaPlan.id == plan_id,
        )
        res = await self.session.execute(stmt)
        return res.scalar_one_or_none()

    async def save_plan(self, plan: TerritoryQuotaPlan) -> TerritoryQuotaPlan:
        self.session.add(plan)
        await self.session.commit()
        await self.session.refresh(plan)
        return plan

    async def delete_plan(self, plan: TerritoryQuotaPlan) -> None:
        await self.session.delete(plan)
        await self.session.commit()
