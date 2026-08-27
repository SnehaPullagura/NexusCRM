from typing import List, Optional
from sqlalchemy import desc, select
from sqlalchemy.ext.asyncio import AsyncSession
from app.modules.ai_engine.models import CustomerChurnAlert, PredictiveDealScore


class AIEngineRepository:
    def __init__(self, session: AsyncSession):
        self.session = session

    async def get_latest_deal_score(self, org_id: str, opp_id: str) -> Optional[PredictiveDealScore]:
        stmt = (
            select(PredictiveDealScore)
            .where(
                PredictiveDealScore.organization_id == org_id,
                PredictiveDealScore.opportunity_id == opp_id,
            )
            .order_by(desc(PredictiveDealScore.scored_at))
        )
        res = await self.session.execute(stmt)
        return res.scalars().first()

    async def save_deal_score(self, score: PredictiveDealScore) -> PredictiveDealScore:
        self.session.add(score)
        await self.session.commit()
        await self.session.refresh(score)
        return score

    async def list_churn_alerts(self, org_id: str) -> List[CustomerChurnAlert]:
        stmt = select(CustomerChurnAlert).where(CustomerChurnAlert.organization_id == org_id, CustomerChurnAlert.is_resolved == False).order_by(desc(CustomerChurnAlert.churn_probability))
        res = await self.session.execute(stmt)
        return list(res.scalars().all())

    async def save_churn_alert(self, alert: CustomerChurnAlert) -> CustomerChurnAlert:
        self.session.add(alert)
        await self.session.commit()
        await self.session.refresh(alert)
        return alert
