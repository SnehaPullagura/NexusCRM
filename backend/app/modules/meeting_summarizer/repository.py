from typing import List, Optional
from sqlalchemy import desc, select
from sqlalchemy.ext.asyncio import AsyncSession
from app.modules.meeting_summarizer.models import MeetingSummary


class MeetingSummaryRepository:
    def __init__(self, session: AsyncSession):
        self.session = session

    async def list_summaries(self, org_id: str) -> List[MeetingSummary]:
        stmt = select(MeetingSummary).where(MeetingSummary.organization_id == org_id).order_by(desc(MeetingSummary.created_at))
        res = await self.session.execute(stmt)
        return list(res.scalars().all())

    async def save_summary(self, summary: MeetingSummary) -> MeetingSummary:
        self.session.add(summary)
        await self.session.commit()
        await self.session.refresh(summary)
        return summary
