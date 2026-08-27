from typing import List, Optional
from sqlalchemy import desc, select
from sqlalchemy.ext.asyncio import AsyncSession
from app.modules.intent_signals.models import BuyerIntentSignal


class IntentSignalsRepository:
    def __init__(self, session: AsyncSession):
        self.session = session

    async def list_signals(self, org_id: str) -> List[BuyerIntentSignal]:
        stmt = select(BuyerIntentSignal).where(BuyerIntentSignal.organization_id == org_id).order_by(desc(BuyerIntentSignal.intent_score))
        res = await self.session.execute(stmt)
        return list(res.scalars().all())

    async def save_signal(self, sig: BuyerIntentSignal) -> BuyerIntentSignal:
        self.session.add(sig)
        await self.session.commit()
        await self.session.refresh(sig)
        return sig
