from typing import List, Optional
from sqlalchemy import desc, select
from sqlalchemy.ext.asyncio import AsyncSession
from app.modules.cpq_pricing.models import PricingRule, SalesCommissionPlan


class CPQPricingRepository:
    def __init__(self, session: AsyncSession):
        self.session = session

    async def list_rules(self, org_id: str) -> List[PricingRule]:
        stmt = select(PricingRule).where(PricingRule.organization_id == org_id).order_by(PricingRule.priority)
        res = await self.session.execute(stmt)
        return list(res.scalars().all())

    async def get_rule_by_id(self, org_id: str, rule_id: str) -> Optional[PricingRule]:
        stmt = select(PricingRule).where(
            PricingRule.organization_id == org_id,
            PricingRule.id == rule_id,
        )
        res = await self.session.execute(stmt)
        return res.scalar_one_or_none()

    async def save_rule(self, rule: PricingRule) -> PricingRule:
        self.session.add(rule)
        await self.session.commit()
        await self.session.refresh(rule)
        return rule

    async def delete_rule(self, rule: PricingRule) -> None:
        await self.session.delete(rule)
        await self.session.commit()

    async def get_commission_plan_by_rep(self, org_id: str, rep_user_id: str) -> Optional[SalesCommissionPlan]:
        stmt = select(SalesCommissionPlan).where(
            SalesCommissionPlan.organization_id == org_id,
            SalesCommissionPlan.rep_user_id == rep_user_id,
            SalesCommissionPlan.is_active == True,
        )
        res = await self.session.execute(stmt)
        return res.scalar_one_or_none()

    async def list_commission_plans(self, org_id: str) -> List[SalesCommissionPlan]:
        stmt = select(SalesCommissionPlan).where(SalesCommissionPlan.organization_id == org_id)
        res = await self.session.execute(stmt)
        return list(res.scalars().all())

    async def save_commission_plan(self, plan: SalesCommissionPlan) -> SalesCommissionPlan:
        self.session.add(plan)
        await self.session.commit()
        await self.session.refresh(plan)
        return plan
