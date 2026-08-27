from typing import List, Optional
from sqlalchemy import desc, select
from sqlalchemy.ext.asyncio import AsyncSession
from app.modules.scim.models import ScimDirectoryUser


class ScimRepository:
    def __init__(self, session: AsyncSession):
        self.session = session

    async def list_users(self, org_id: str) -> List[ScimDirectoryUser]:
        stmt = select(ScimDirectoryUser).where(ScimDirectoryUser.organization_id == org_id).order_by(desc(ScimDirectoryUser.created_at))
        res = await self.session.execute(stmt)
        return list(res.scalars().all())

    async def get_user_by_id(self, org_id: str, user_id: str) -> Optional[ScimDirectoryUser]:
        stmt = select(ScimDirectoryUser).where(
            ScimDirectoryUser.organization_id == org_id,
            ScimDirectoryUser.id == user_id,
        )
        res = await self.session.execute(stmt)
        return res.scalar_one_or_none()

    async def save_user(self, user: ScimDirectoryUser) -> ScimDirectoryUser:
        self.session.add(user)
        await self.session.commit()
        await self.session.refresh(user)
        return user

    async def delete_user(self, user: ScimDirectoryUser) -> None:
        await self.session.delete(user)
        await self.session.commit()
