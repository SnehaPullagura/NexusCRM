from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession
from app.api.dependencies import get_current_organization_id, get_db_session, require_permission
from app.modules.scim.schemas import (
    ScimListResponse,
    ScimUserCreate,
    ScimUserResponse,
)
from app.modules.scim.service import ScimService

router = APIRouter(prefix="/scim/v2", tags=["Enterprise SCIM 2.0 Identity Directory Provisioning (RFC 7644)"])


def get_scim_service(session: AsyncSession = Depends(get_db_session)) -> ScimService:
    return ScimService(session)


@router.get(
    "/Users",
    response_model=ScimListResponse,
    summary="SCIM 2.0 List Users Endpoint (RFC 7644 §3.4.2)",
    dependencies=[Depends(require_permission("organization:admin"))],
)
async def list_scim_users(
    org_id: str = Depends(get_current_organization_id),
    service: ScimService = Depends(get_scim_service),
):
    return await service.list_users(org_id)


@router.post(
    "/Users",
    response_model=ScimUserResponse,
    status_code=status.HTTP_201_CREATED,
    summary="SCIM 2.0 Create User Endpoint (RFC 7644 §3.3)",
    dependencies=[Depends(require_permission("organization:admin"))],
)
async def create_scim_user(
    payload: ScimUserCreate,
    org_id: str = Depends(get_current_organization_id),
    service: ScimService = Depends(get_scim_service),
):
    return await service.create_user(org_id, payload)
