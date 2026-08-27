from typing import List, Optional
from sqlalchemy import desc, select
from sqlalchemy.ext.asyncio import AsyncSession
from app.modules.sandboxes.models import TenantSandbox


class SandboxRepository:
    def __init__(self, session: AsyncSession):
        self.session = session

    async def list_sandboxes(self, org_id: str) -> List[TenantSandbox]:
        stmt = select(TenantSandbox).where(TenantSandbox.organization_id == org_id).order_by(desc(TenantSandbox.created_at))
        res = await self.session.execute(stmt)
        return list(res.scalars().all())

    async def get_sandbox_by_id(self, org_id: str, box_id: str) -> Optional[TenantSandbox]:
        stmt = select(TenantSandbox).where(
            TenantSandbox.organization_id == org_id,
            TenantSandbox.id == box_id,
        )
        res = await self.session.execute(stmt)
        return res.scalar_one_or_none()

    async def save_sandbox(self, box: TenantSandbox) -> TenantSandbox:
        self.session.add(box)
        await self.session.commit()
        await self.session.refresh(box)
        return box

    async def delete_sandbox(self, box: TenantSandbox) -> None:
        await self.session.delete(box)
        await self.session.commit()
