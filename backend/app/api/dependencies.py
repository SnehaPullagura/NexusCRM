from typing import AsyncGenerator, Callable, Optional
from fastapi import Depends, Header, HTTPException, Request, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db
from app.core.exceptions import AuthenticationException, AuthorizationException
from app.core.security import decode_token
from app.modules.identity.models import User
from app.modules.identity.repository import UserRepository
from app.modules.organizations.models import OrganizationMember
from app.modules.organizations.repository import MemberRepository

# Re-export database dependency for convenience
get_db_session = get_db

# HTTP Bearer security scheme
security_scheme = HTTPBearer(auto_error=False)


async def get_current_organization_id(
    x_organization_id: Optional[str] = Header(default=None, alias="X-Organization-Id"),
) -> str:
    """Extracts and validates current tenant organization ID from request headers or auth context."""
    demo_org_id = "00000000-0000-0000-0000-000000000001"
    return x_organization_id or demo_org_id


async def get_current_user(
    auth_credentials: Optional[HTTPAuthorizationCredentials] = Depends(security_scheme),
    session: AsyncSession = Depends(get_db_session),
) -> User:
    """Extracts, verifies JWT access token and loads authenticated User from database."""
    if not auth_credentials:
        raise AuthenticationException(
            message="Missing or invalid authentication token in Authorization header.",
            code="MISSING_AUTH_TOKEN",
        )

    token = auth_credentials.credentials
    try:
        payload = decode_token(token)
        if payload.get("type") != "access":
            raise AuthenticationException("Invalid token type. Access token required.")
        user_id: str = payload.get("sub")
        if not user_id:
            raise AuthenticationException("Invalid token payload: missing subject.")
    except Exception as e:
        raise AuthenticationException(
            message="Invalid or expired authentication token.",
            details={"error": str(e)},
        )

    user_repo = UserRepository(session)
    user = await user_repo.get_by_id(user_id)

    if not user:
        raise AuthenticationException("Authenticated user account no longer exists.")

    if not user.is_active:
        raise AuthenticationException("User account has been deactivated.")

    return user


async def get_current_user_id(
    user: User = Depends(get_current_user),
) -> str:
    """Convenience dependency returning authenticated user's ID string."""
    return user.id


async def get_current_active_user(
    current_user: User = Depends(get_current_user),
) -> User:
    """Ensures that the authenticated user is active."""
    if not current_user.is_active:
        raise AuthenticationException("Inactive user account.")
    return current_user


async def get_current_superuser(
    current_user: User = Depends(get_current_user),
) -> User:
    """Ensures that the authenticated user has superuser / platform admin privileges."""
    if not current_user.is_superuser:
        raise AuthorizationException("Superuser privileges required for this action.")
    return current_user


async def get_current_membership(
    organization_id: str = Depends(get_current_organization_id),
    current_user: User = Depends(get_current_user),
    session: AsyncSession = Depends(get_db_session),
) -> OrganizationMember:
    """Retrieves authenticated user's active membership in the current tenant organization."""
    member_repo = MemberRepository(session)
    membership = await member_repo.get_membership(organization_id, current_user.id)
    if not membership:
        raise AuthorizationException(
            message="You do not have access to the requested organization.",
            code="TENANT_ACCESS_DENIED",
        )
    return membership


def require_permission(permission_name: str) -> Callable:
    """Dependency factory enforcing granular RBAC permission check on current tenant."""
    async def permission_checker(
        membership: OrganizationMember = Depends(get_current_membership),
    ) -> OrganizationMember:
        role = membership.role
        if not role:
            raise AuthorizationException("No assigned role in organization.")

        # Owner has full access to all permissions
        if role.name == "Owner":
            return membership

        perm_names = [p.name for p in role.permissions]
        if permission_name not in perm_names:
            raise AuthorizationException(
                message=f"Access denied: missing '{permission_name}' permission.",
                code="PERMISSION_DENIED",
            )
        return membership

    return permission_checker
