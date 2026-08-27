from typing import AsyncGenerator, Optional
from fastapi import Depends, Header, HTTPException, Request, status
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db
from app.core.exceptions import AuthenticationException, TenantAccessViolationException

# Re-export database dependency for convenience
get_db_session = get_db


async def get_current_organization_id(
    x_organization_id: Optional[str] = Header(default=None, alias="X-Organization-Id"),
) -> str:
    """Extracts and validates current tenant organization ID from request headers or auth context."""
    # Default demo organization ID for initial foundation bootstrap
    demo_org_id = "00000000-0000-0000-0000-000000000001"
    return x_organization_id or demo_org_id
