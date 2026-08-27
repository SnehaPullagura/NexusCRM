from datetime import datetime, timezone
from typing import List, Optional, Sequence
from sqlalchemy import func, select, update
from sqlalchemy.ext.asyncio import AsyncSession
from app.modules.notifications.models import Notification
from app.shared.repository import BaseRepository


class NotificationRepository(BaseRepository[Notification]):
    """Repository for managing multi-tenant user notifications."""

    def __init__(self, session: AsyncSession):
        super().__init__(Notification, session)

    async def list_for_user(
        self,
        user_id: str,
        organization_id: str,
        is_read: Optional[bool] = None,
        limit: int = 50,
    ) -> Sequence[Notification]:
        query = select(Notification).where(
            Notification.user_id == user_id,
            Notification.organization_id == organization_id,
        )
        if is_read is not None:
            query = query.where(Notification.is_read == is_read)
        query = query.order_by(Notification.created_at.desc()).limit(limit)
        result = await self.session.execute(query)
        return result.scalars().all()

    async def get_unread_count(self, user_id: str, organization_id: str) -> int:
        query = select(func.count(Notification.id)).where(
            Notification.user_id == user_id,
            Notification.organization_id == organization_id,
            Notification.is_read == False,
        )
        result = await self.session.execute(query)
        return result.scalar_one() or 0

    async def mark_as_read(
        self,
        notification_id: str,
        user_id: str,
        organization_id: str,
    ) -> Optional[Notification]:
        notif = await self.get_by_id_scoped(notification_id, organization_id)
        if not notif or notif.user_id != user_id:
            return None

        notif.is_read = True
        notif.read_at = datetime.now(timezone.utc)
        await self.session.flush()
        return notif

    async def mark_all_as_read(self, user_id: str, organization_id: str) -> int:
        now = datetime.now(timezone.utc)
        query = (
            update(Notification)
            .where(
                Notification.user_id == user_id,
                Notification.organization_id == organization_id,
                Notification.is_read == False,
            )
            .values(is_read=True, read_at=now)
        )
        result = await self.session.execute(query)
        await self.session.flush()
        return result.rowcount or 0
