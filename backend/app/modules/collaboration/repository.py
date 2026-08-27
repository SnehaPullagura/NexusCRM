from typing import List, Optional
from sqlalchemy import desc, select
from sqlalchemy.ext.asyncio import AsyncSession
from app.modules.collaboration.models import CollaborationWarRoom


class CollaborationRepository:
    def __init__(self, session: AsyncSession):
        self.session = session

    async def list_war_rooms(self, org_id: str) -> List[CollaborationWarRoom]:
        stmt = select(CollaborationWarRoom).where(CollaborationWarRoom.organization_id == org_id).order_by(desc(CollaborationWarRoom.updated_at))
        res = await self.session.execute(stmt)
        return list(res.scalars().all())

    async def get_war_room_by_id(self, org_id: str, room_id: str) -> Optional[CollaborationWarRoom]:
        stmt = select(CollaborationWarRoom).where(
            CollaborationWarRoom.organization_id == org_id,
            CollaborationWarRoom.id == room_id,
        )
        res = await self.session.execute(stmt)
        return res.scalar_one_or_none()

    async def save_war_room(self, room: CollaborationWarRoom) -> CollaborationWarRoom:
        self.session.add(room)
        await self.session.commit()
        await self.session.refresh(room)
        return room

    async def delete_war_room(self, room: CollaborationWarRoom) -> None:
        await self.session.delete(room)
        await self.session.commit()
