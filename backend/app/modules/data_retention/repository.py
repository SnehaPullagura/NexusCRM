from typing import List, Optional
from sqlalchemy import desc, select
from sqlalchemy.ext.asyncio import AsyncSession
from app.modules.data_retention.models import RetentionPolicyRule


class RetentionRepository:
    def __init__(self, session: AsyncSession):
        self.session = session

    async def list_policies(self, org_id: str) -> List[RetentionPolicyRule]:
        stmt = select(RetentionPolicyRule).where(RetentionPolicyRule.organization_id == org_id).order_by(desc(RetentionPolicyRule.created_at))
        res = await self.session.execute(stmt)
        return list(res.scalars().all())

    async def get_policy_by_id(self, org_id: str, pol_id: str) -> Optional[RetentionPolicyRule]:
        stmt = select(RetentionPolicyRule).where(
            RetentionPolicyRule.organization_id == org_id,
            RetentionPolicyRule.id == pol_id,
        )
        res = await self.session.execute(stmt)
        return res.scalar_one_or_none()

    async def save_policy(self, pol: RetentionPolicyRule) -> RetentionPolicyRule:
        self.session.add(pol)
        await self.session.commit()
        await self.session.refresh(pol)
        return pol
