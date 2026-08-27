from datetime import datetime, timezone
from typing import Optional, Sequence
from sqlalchemy import select, update
from sqlalchemy.ext.asyncio import AsyncSession
from app.modules.identity.models import User, UserSession
from app.shared.repository import BaseRepository


class UserRepository(BaseRepository[User]):
    """Repository for user data operations."""

    def __init__(self, session: AsyncSession):
        super().__init__(User, session)

    async def get_by_email(self, email: str) -> Optional[User]:
        """Looks up a user by email (case-insensitive)."""
        query = select(User).where(User.email == email.lower().strip())
        result = await self.session.execute(query)
        return result.scalar_one_or_none()

    async def email_exists(self, email: str) -> bool:
        """Checks if an email is already registered."""
        user = await self.get_by_email(email)
        return user is not None


class SessionRepository(BaseRepository[UserSession]):
    """Repository for user refresh sessions."""

    def __init__(self, session: AsyncSession):
        super().__init__(UserSession, session)

    async def get_active_session(self, refresh_token: str) -> Optional[UserSession]:
        """Retrieves a valid, unrevoked session by refresh token."""
        now = datetime.now(timezone.utc)
        query = select(UserSession).where(
            UserSession.refresh_token == refresh_token,
            UserSession.is_revoked == False,
            UserSession.expires_at > now,
        )
        result = await self.session.execute(query)
        return result.scalar_one_or_none()

    async def revoke_session(self, refresh_token: str) -> None:
        """Revokes a specific session."""
        stmt = (
            update(UserSession)
            .where(UserSession.refresh_token == refresh_token)
            .values(is_revoked=True)
        )
        await self.session.execute(stmt)
        await self.session.flush()

    async def revoke_all_user_sessions(self, user_id: str) -> None:
        """Revokes all active sessions for a user (e.g. after password change)."""
        stmt = (
            update(UserSession)
            .where(UserSession.user_id == user_id, UserSession.is_revoked == False)
            .values(is_revoked=True)
        )
        await self.session.execute(stmt)
        await self.session.flush()
