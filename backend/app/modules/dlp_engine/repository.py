from typing import List, Optional
from sqlalchemy import desc, select
from sqlalchemy.ext.asyncio import AsyncSession
from app.modules.dlp_engine.models import DLPRule


class DLPRepository:
    def __init__(self, session: AsyncSession):
        self.session = session

    async def list_rules(self, org_id: str) -> List[DLPRule]:
        stmt = select(DLPRule).where(DLPRule.organization_id == org_id).order_by(desc(DLPRule.created_at))
        res = await self.session.execute(stmt)
        return list(res.scalars().all())

    async def get_rule_by_id(self, org_id: str, rule_id: str) -> Optional[DLPRule]:
        stmt = select(DLPRule).where(
            DLPRule.organization_id == org_id,
            DLPRule.id == rule_id,
        )
        res = await self.session.execute(stmt)
        return res.scalar_one_or_none()

    async def save_rule(self, rule: DLPRule) -> DLPRule:
        self.session.add(rule)
        await self.session.commit()
        await self.session.refresh(rule)
        return rule

    async def delete_rule(self, rule: DLPRule) -> None:
        await self.session.delete(rule)
        await self.session.commit()
