from typing import List, Optional
from sqlalchemy import desc, select
from sqlalchemy.ext.asyncio import AsyncSession
from app.modules.soc2_evidence.models import SOC2ControlEvidence


class SOC2EvidenceRepository:
    def __init__(self, session: AsyncSession):
        self.session = session

    async def list_controls(self, org_id: str) -> List[SOC2ControlEvidence]:
        stmt = select(SOC2ControlEvidence).where(SOC2ControlEvidence.organization_id == org_id).order_by(SOC2ControlEvidence.control_code)
        res = await self.session.execute(stmt)
        return list(res.scalars().all())

    async def save_control(self, ctrl: SOC2ControlEvidence) -> SOC2ControlEvidence:
        self.session.add(ctrl)
        await self.session.commit()
        await self.session.refresh(ctrl)
        return ctrl
