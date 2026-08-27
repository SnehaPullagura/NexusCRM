from typing import List, Optional
from sqlalchemy import desc, select
from sqlalchemy.ext.asyncio import AsyncSession
from app.modules.voice_agent.models import LiveCallCue


class VoiceAgentRepository:
    def __init__(self, session: AsyncSession):
        self.session = session

    async def list_cues(self, org_id: str, call_id: Optional[str] = None) -> List[LiveCallCue]:
        stmt = select(LiveCallCue).where(LiveCallCue.organization_id == org_id)
        if call_id:
            stmt = stmt.where(LiveCallCue.call_id == call_id)
        stmt = stmt.order_by(desc(LiveCallCue.detected_at))
        res = await self.session.execute(stmt)
        return list(res.scalars().all())

    async def save_cue(self, cue: LiveCallCue) -> LiveCallCue:
        self.session.add(cue)
        await self.session.commit()
        await self.session.refresh(cue)
        return cue
