from typing import Optional
from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.ext.asyncio import AsyncSession
from app.api.dependencies import (
    get_current_organization_id,
    get_current_user,
    get_db_session,
    require_permission,
)
from app.modules.identity.models import User
from app.modules.opportunities.models import OpportunityStatus
from app.modules.opportunities.schemas import (
    OpportunityCreateRequest,
    OpportunityDetailResponse,
    OpportunityKanbanResponse,
    OpportunityResponse,
    OpportunityTransitionRequest,
    OpportunityUpdateRequest,
    PipelineMetricsResponse,
)
from app.modules.opportunities.service import OpportunityService
from app.shared.schemas import APIResponse, PaginatedResponse, PaginationParams, SortOrder

router = APIRouter(prefix="/opportunities", tags=["Opportunities & Deals"])


def get_opportunity_service(session: AsyncSession = Depends(get_db_session)) -> OpportunityService:
    return OpportunityService(session)


@router.post(
    "",
    response_model=APIResponse[OpportunityResponse],
    status_code=status.HTTP_201_CREATED,
    summary="Create a new sales opportunity / deal",
    dependencies=[Depends(require_permission("opportunity:create"))],
)
async def create_opportunity(
    request_data: OpportunityCreateRequest,
    current_user: User = Depends(get_current_user),
    org_id: str = Depends(get_current_organization_id),
    service: OpportunityService = Depends(get_opportunity_service),
):
    opp = await service.create_opportunity(request_data, org_id, current_user.id)
    return APIResponse.ok(data=opp)


@router.get(
    "",
    response_model=PaginatedResponse[OpportunityResponse],
    status_code=status.HTTP_200_OK,
    summary="List opportunities with pipeline/stage filters and pagination",
    dependencies=[Depends(require_permission("opportunity:read"))],
)
async def list_opportunities(
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
    search: Optional[str] = Query(default=None),
    sort_by: Optional[str] = Query(default="created_at"),
    sort_order: SortOrder = Query(default=SortOrder.DESC),
    pipeline_id: Optional[str] = Query(default=None),
    stage_id: Optional[str] = Query(default=None),
    status: Optional[OpportunityStatus] = Query(default=None),
    customer_id: Optional[str] = Query(default=None),
    org_id: str = Depends(get_current_organization_id),
    service: OpportunityService = Depends(get_opportunity_service),
):
    params = PaginationParams(page=page, page_size=page_size, search=search, sort_by=sort_by, sort_order=sort_order)
    return await service.list_opportunities(
        params=params,
        organization_id=org_id,
        pipeline_id=pipeline_id,
        stage_id=stage_id,
        status=status,
        customer_id=customer_id,
    )


@router.get(
    "/kanban/{pipeline_id}",
    response_model=APIResponse[OpportunityKanbanResponse],
    status_code=status.HTTP_200_OK,
    summary="Get full Kanban board structure for a pipeline",
    dependencies=[Depends(require_permission("opportunity:read"))],
)
async def get_kanban_board(
    pipeline_id: str,
    org_id: str = Depends(get_current_organization_id),
    service: OpportunityService = Depends(get_opportunity_service),
):
    kanban = await service.get_kanban_board(pipeline_id, org_id)
    return APIResponse.ok(data=kanban)


@router.get(
    "/metrics",
    response_model=APIResponse[PipelineMetricsResponse],
    status_code=status.HTTP_200_OK,
    summary="Get revenue forecasting and win rate metrics",
    dependencies=[Depends(require_permission("opportunity:read"))],
)
async def get_metrics(
    org_id: str = Depends(get_current_organization_id),
    service: OpportunityService = Depends(get_opportunity_service),
):
    metrics = await service.get_metrics(org_id)
    return APIResponse.ok(data=metrics)


@router.get(
    "/{id}",
    response_model=APIResponse[OpportunityDetailResponse],
    status_code=status.HTTP_200_OK,
    summary="Get opportunity details",
    dependencies=[Depends(require_permission("opportunity:read"))],
)
async def get_opportunity(
    id: str,
    org_id: str = Depends(get_current_organization_id),
    service: OpportunityService = Depends(get_opportunity_service),
):
    opp = await service.get_opportunity(id, org_id)
    return APIResponse.ok(data=opp)


@router.put(
    "/{id}",
    response_model=APIResponse[OpportunityResponse],
    status_code=status.HTTP_200_OK,
    summary="Update opportunity details",
    dependencies=[Depends(require_permission("opportunity:update"))],
)
async def update_opportunity(
    id: str,
    request_data: OpportunityUpdateRequest,
    current_user: User = Depends(get_current_user),
    org_id: str = Depends(get_current_organization_id),
    service: OpportunityService = Depends(get_opportunity_service),
):
    updated = await service.update_opportunity(id, request_data, org_id, current_user.id)
    return APIResponse.ok(data=updated)


@router.post(
    "/{id}/transition",
    response_model=APIResponse[OpportunityResponse],
    status_code=status.HTTP_200_OK,
    summary="Transition opportunity to a new pipeline stage (Kanban Drag)",
    dependencies=[Depends(require_permission("opportunity:update"))],
)
async def transition_stage(
    id: str,
    request_data: OpportunityTransitionRequest,
    current_user: User = Depends(get_current_user),
    org_id: str = Depends(get_current_organization_id),
    service: OpportunityService = Depends(get_opportunity_service),
):
    transitioned = await service.transition_stage(id, request_data, org_id, current_user.id)
    return APIResponse.ok(data=transitioned)


@router.delete(
    "/{id}",
    response_model=APIResponse[dict],
    status_code=status.HTTP_200_OK,
    summary="Delete opportunity",
    dependencies=[Depends(require_permission("opportunity:delete"))],
)
async def delete_opportunity(
    id: str,
    org_id: str = Depends(get_current_organization_id),
    service: OpportunityService = Depends(get_opportunity_service),
):
    await service.delete_opportunity(id, org_id)
    return APIResponse.ok(data={"message": "Opportunity deleted successfully."})
