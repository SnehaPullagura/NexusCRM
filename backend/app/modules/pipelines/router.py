from typing import List
from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession
from app.api.dependencies import (
    get_current_organization_id,
    get_current_user,
    get_db_session,
    require_permission,
)
from app.modules.identity.models import User
from app.modules.pipelines.schemas import (
    PipelineCreateRequest,
    PipelineDetailResponse,
    PipelineResponse,
)
from app.modules.pipelines.service import PipelineService
from app.shared.schemas import APIResponse

router = APIRouter(prefix="/pipelines", tags=["Sales Pipelines & Stages"])


def get_pipeline_service(session: AsyncSession = Depends(get_db_session)) -> PipelineService:
    return PipelineService(session)


@router.post(
    "",
    response_model=APIResponse[PipelineResponse],
    status_code=status.HTTP_201_CREATED,
    summary="Create a custom sales pipeline with stages",
    dependencies=[Depends(require_permission("settings:manage"))],
)
async def create_pipeline(
    request_data: PipelineCreateRequest,
    current_user: User = Depends(get_current_user),
    org_id: str = Depends(get_current_organization_id),
    service: PipelineService = Depends(get_pipeline_service),
):
    pipe = await service.create_pipeline(request_data, org_id)
    return APIResponse.ok(data=pipe)


@router.get(
    "",
    response_model=APIResponse[List[PipelineResponse]],
    status_code=status.HTTP_200_OK,
    summary="List all sales pipelines and their ordered stages",
    dependencies=[Depends(require_permission("opportunity:read"))],
)
async def list_pipelines(
    org_id: str = Depends(get_current_organization_id),
    service: PipelineService = Depends(get_pipeline_service),
):
    pipelines = await service.list_pipelines(org_id)
    return APIResponse.ok(data=pipelines)


@router.get(
    "/{id}",
    response_model=APIResponse[PipelineDetailResponse],
    status_code=status.HTTP_200_OK,
    summary="Get pipeline details and revenue metrics",
    dependencies=[Depends(require_permission("opportunity:read"))],
)
async def get_pipeline(
    id: str,
    org_id: str = Depends(get_current_organization_id),
    service: PipelineService = Depends(get_pipeline_service),
):
    pipeline = await service.get_pipeline(id, org_id)
    return APIResponse.ok(data=pipeline)


@router.delete(
    "/{id}",
    response_model=APIResponse[dict],
    status_code=status.HTTP_200_OK,
    summary="Delete a custom pipeline",
    dependencies=[Depends(require_permission("settings:manage"))],
)
async def delete_pipeline(
    id: str,
    org_id: str = Depends(get_current_organization_id),
    service: PipelineService = Depends(get_pipeline_service),
):
    await service.delete_pipeline(id, org_id)
    return APIResponse.ok(data={"message": "Pipeline deleted successfully."})
