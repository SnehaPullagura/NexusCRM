from typing import List
from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession
from app.api.dependencies import get_current_organization_id, get_current_user_id, get_db_session, require_permission
from app.modules.sandboxes.schemas import (
    SandboxCreate,
    SandboxResponse,
    SyntheticSeedResult,
)
from app.modules.sandboxes.service import SandboxService
from app.shared.schemas import APIResponse

router = APIRouter(prefix="/sandboxes", tags=["Enterprise Multi-Tenant Sandboxes & Synthetic Data Engine"])


def get_sandbox_service(session: AsyncSession = Depends(get_db_session)) -> SandboxService:
    return SandboxService(session)


@router.get(
    "",
    response_model=APIResponse[List[SandboxResponse]],
    summary="List isolated tenant development and staging sandboxes",
    dependencies=[Depends(require_permission("organization:admin"))],
)
async def list_sandboxes(
    org_id: str = Depends(get_current_organization_id),
    service: SandboxService = Depends(get_sandbox_service),
):
    boxes = await service.list_sandboxes(org_id)
    return APIResponse.ok(data=boxes)


@router.post(
    "",
    response_model=APIResponse[SandboxResponse],
    status_code=status.HTTP_201_CREATED,
    summary="Provision a new isolated developer or staging sandbox",
    dependencies=[Depends(require_permission("organization:admin"))],
)
async def create_sandbox(
    payload: SandboxCreate,
    org_id: str = Depends(get_current_organization_id),
    user_id: str = Depends(get_current_user_id),
    service: SandboxService = Depends(get_sandbox_service),
):
    box = await service.create_sandbox(org_id, user_id, payload)
    return APIResponse.created(data=box)


@router.post(
    "/{box_id}/seed-data",
    response_model=APIResponse[SyntheticSeedResult],
    summary="Generate and populate synthetic enterprise CRM test dataset",
    dependencies=[Depends(require_permission("organization:admin"))],
)
async def seed_synthetic_data(
    box_id: str,
    org_id: str = Depends(get_current_organization_id),
    service: SandboxService = Depends(get_sandbox_service),
):
    result = await service.seed_synthetic_data(org_id, box_id)
    return APIResponse.ok(data=result)


@router.delete(
    "/{box_id}",
    response_model=APIResponse[dict],
    summary="Tear down and delete sandbox environment",
    dependencies=[Depends(require_permission("organization:admin"))],
)
async def delete_sandbox(
    box_id: str,
    org_id: str = Depends(get_current_organization_id),
    service: SandboxService = Depends(get_sandbox_service),
):
    await service.delete_sandbox(org_id, box_id)
    return APIResponse.ok(data={"deleted": True, "sandbox_id": box_id})
