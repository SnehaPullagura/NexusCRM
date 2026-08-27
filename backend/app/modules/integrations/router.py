from typing import List, Optional
from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.ext.asyncio import AsyncSession
from app.api.dependencies import get_current_organization_id, get_db_session, require_permission
from app.modules.integrations.schemas import (
    IntegrationConfigResponse,
    IntegrationConnectRequest,
    IntegrationDirectoryItem,
    IntegrationSyncLogResponse,
    IntegrationUpdateRequest,
    TriggerSyncRequest,
    TriggerSyncResponse,
)
from app.modules.integrations.service import IntegrationService
from app.shared.schemas import APIResponse

router = APIRouter(prefix="/integrations", tags=["Enterprise Third-Party Integrations & Connectors"])


def get_integration_service(session: AsyncSession = Depends(get_db_session)) -> IntegrationService:
    return IntegrationService(session)


@router.get(
    "/directory",
    response_model=APIResponse[List[IntegrationDirectoryItem]],
    summary="List enterprise app directory with active connection status",
    dependencies=[Depends(require_permission("organization:read"))],
)
async def get_directory(
    org_id: str = Depends(get_current_organization_id),
    service: IntegrationService = Depends(get_integration_service),
):
    items = await service.get_directory(org_id)
    return APIResponse.ok(data=items)


@router.post(
    "/connect",
    response_model=APIResponse[IntegrationConfigResponse],
    status_code=status.HTTP_201_CREATED,
    summary="Connect and configure third-party SaaS integration",
    dependencies=[Depends(require_permission("organization:admin"))],
)
async def connect_integration(
    payload: IntegrationConnectRequest,
    org_id: str = Depends(get_current_organization_id),
    service: IntegrationService = Depends(get_integration_service),
):
    config = await service.connect_integration(org_id, payload)
    return APIResponse.created(data=config)


@router.delete(
    "/{config_id}",
    response_model=APIResponse[dict],
    summary="Disconnect and delete integration configuration",
    dependencies=[Depends(require_permission("organization:admin"))],
)
async def disconnect_integration(
    config_id: str,
    org_id: str = Depends(get_current_organization_id),
    service: IntegrationService = Depends(get_integration_service),
):
    await service.disconnect_integration(org_id, config_id)
    return APIResponse.ok(data={"disconnected": True, "config_id": config_id})


@router.post(
    "/{config_id}/sync",
    response_model=APIResponse[TriggerSyncResponse],
    summary="Trigger immediate on-demand synchronization job",
    dependencies=[Depends(require_permission("organization:admin"))],
)
async def trigger_sync(
    config_id: str,
    payload: TriggerSyncRequest,
    org_id: str = Depends(get_current_organization_id),
    service: IntegrationService = Depends(get_integration_service),
):
    res = await service.trigger_sync(org_id, config_id, payload)
    return APIResponse.ok(data=res)


@router.get(
    "/logs",
    response_model=APIResponse[List[IntegrationSyncLogResponse]],
    summary="List integration sync execution audit logs",
    dependencies=[Depends(require_permission("organization:read"))],
)
async def list_sync_logs(
    config_id: Optional[str] = Query(default=None),
    limit: int = Query(default=50, ge=1, le=200),
    org_id: str = Depends(get_current_organization_id),
    service: IntegrationService = Depends(get_integration_service),
):
    logs = await service.list_sync_logs(org_id, config_id=config_id, limit=limit)
    return APIResponse.ok(data=logs)
