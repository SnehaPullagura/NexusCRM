from datetime import datetime, timedelta, timezone
from typing import Any, Dict, Optional, Tuple
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.config import settings
from app.core.exceptions import (
    AuthenticationException,
    ConflictException,
    EntityNotFoundException,
    ValidationException,
)
from app.core.logging import logger
from app.core.security import (
    create_access_token,
    create_refresh_token,
    decode_token,
    get_password_hash,
    verify_password,
)
from app.modules.identity.models import User, UserSession
from app.modules.identity.repository import SessionRepository, UserRepository
from app.modules.identity.schemas import (
    ChangePasswordRequest,
    TokenResponse,
    UserLoginRequest,
    UserRegisterRequest,
    UserResponse,
    UserUpdateRequest,
)
from app.shared.events import DomainEvent, EventDispatcher


from dataclasses import dataclass

@dataclass
class UserRegisteredEvent(DomainEvent):
    user_id: str = ""
    email: str = ""
    full_name: str = ""


@dataclass
class UserLoggedInEvent(DomainEvent):
    user_id: str = ""
    email: str = ""


class IdentityService:
    """Service handling user authentication, registration, and profile operations."""

    def __init__(self, session: AsyncSession):
        self.session = session
        self.user_repo = UserRepository(session)
        self.session_repo = SessionRepository(session)

    async def register(
        self,
        request: UserRegisterRequest,
        client_ip: Optional[str] = None,
        user_agent: Optional[str] = None,
    ) -> TokenResponse:
        """Registers a new user and issues JWT authentication tokens."""
        email_clean = request.email.lower().strip()

        # 1. Check if email exists
        if await self.user_repo.email_exists(email_clean):
            raise ConflictException(
                message=f"An account with email '{email_clean}' already exists.",
                code="EMAIL_ALREADY_EXISTS",
            )

        # 2. Hash password & persist user
        hashed_pw = get_password_hash(request.password)
        user = User(
            email=email_clean,
            hashed_password=hashed_pw,
            first_name=request.first_name.strip(),
            last_name=request.last_name.strip(),
            phone_number=request.phone_number,
            is_active=True,
            is_verified=False,
            is_superuser=False,
        )
        created_user = await self.user_repo.create(user)
        logger.info(f"New user registered: {created_user.email} (ID: {created_user.id})")

        # 3. Create session & issue tokens
        tokens = await self._issue_tokens(created_user, client_ip, user_agent)

        # 4. Dispatch domain event
        EventDispatcher.dispatch_background(
            UserRegisteredEvent(
                user_id=created_user.id,
                email=created_user.email,
                full_name=created_user.full_name,
            )
        )

        return tokens

    async def authenticate(
        self,
        request: UserLoginRequest,
        client_ip: Optional[str] = None,
        user_agent: Optional[str] = None,
    ) -> TokenResponse:
        """Authenticates user credentials and issues tokens."""
        email_clean = request.email.lower().strip()
        user = await self.user_repo.get_by_email(email_clean)

        if not user or not verify_password(request.password, user.hashed_password):
            raise AuthenticationException(
                message="Invalid email or password.",
                details={"email": email_clean},
            )

        if not user.is_active:
            raise AuthenticationException(
                message="Your account has been deactivated. Please contact support.",
                details={"email": email_clean},
            )

        logger.info(f"User authenticated successfully: {user.email}")
        tokens = await self._issue_tokens(user, client_ip, user_agent)

        EventDispatcher.dispatch_background(
            UserLoggedInEvent(user_id=user.id, email=user.email)
        )

        return tokens

    async def refresh_tokens(
        self,
        refresh_token: str,
        client_ip: Optional[str] = None,
        user_agent: Optional[str] = None,
    ) -> TokenResponse:
        """Rotates refresh token and issues fresh access token."""
        try:
            payload = decode_token(refresh_token)
            if payload.get("type") != "refresh":
                raise AuthenticationException("Invalid token type. Refresh token required.")
            user_id = payload.get("sub")
        except Exception:
            raise AuthenticationException("Refresh token is invalid or expired.")

        # Check DB session
        active_session = await self.session_repo.get_active_session(refresh_token)
        if not active_session:
            raise AuthenticationException("Session is invalid or has been revoked.")

        user = await self.user_repo.get_by_id(user_id)
        if not user or not user.is_active:
            raise AuthenticationException("User account is inactive or not found.")

        # Revoke old session (token rotation)
        await self.session_repo.revoke_session(refresh_token)

        # Issue new token pair
        return await self._issue_tokens(user, client_ip, user_agent)

    async def logout(self, refresh_token: str) -> None:
        """Revokes the given session."""
        await self.session_repo.revoke_session(refresh_token)

    async def get_profile(self, user_id: str) -> UserResponse:
        """Fetches profile for a user ID."""
        user = await self.user_repo.get_by_id_or_raise(user_id)
        return UserResponse.model_validate(user)

    async def update_profile(self, user_id: str, request: UserUpdateRequest) -> UserResponse:
        """Updates user profile details."""
        user = await self.user_repo.get_by_id_or_raise(user_id)
        update_data = request.model_dump(exclude_unset=True)
        updated_user = await self.user_repo.update(user, update_data)
        return UserResponse.model_validate(updated_user)

    async def change_password(self, user_id: str, request: ChangePasswordRequest) -> None:
        """Verifies current password and updates with new password, revoking other sessions."""
        user = await self.user_repo.get_by_id_or_raise(user_id)
        if not verify_password(request.current_password, user.hashed_password):
            raise ValidationException(
                message="Current password is incorrect.",
                details={"field": "current_password"},
            )

        new_hashed = get_password_hash(request.new_password)
        await self.user_repo.update(user, {"hashed_password": new_hashed})
        await self.session_repo.revoke_all_user_sessions(user_id)
        logger.info(f"Password changed and sessions revoked for user: {user.email}")

    async def _issue_tokens(
        self,
        user: User,
        client_ip: Optional[str] = None,
        user_agent: Optional[str] = None,
    ) -> TokenResponse:
        """Generates access and refresh tokens and records session."""
        access_token = create_access_token(
            subject=user.id,
            roles=["Admin"] if user.is_superuser else ["User"],
        )
        refresh_token = create_refresh_token(subject=user.id)

        # Store session in DB
        session_expires = datetime.now(timezone.utc) + timedelta(days=settings.REFRESH_TOKEN_EXPIRE_DAYS)
        session = UserSession(
            user_id=user.id,
            refresh_token=refresh_token,
            user_agent=user_agent[:255] if user_agent else None,
            ip_address=client_ip[:45] if client_ip else None,
            expires_at=session_expires,
            is_revoked=False,
        )
        await self.session_repo.create(session)

        return TokenResponse(
            access_token=access_token,
            refresh_token=refresh_token,
            token_type="bearer",
            expires_in=settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60,
            user=UserResponse.model_validate(user),
        )
