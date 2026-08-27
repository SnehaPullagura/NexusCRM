from typing import List
from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession
from app.api.dependencies import get_current_organization_id, get_db_session, require_permission
from app.modules.territory_planning.schemas import (
    OptimizeBalancingRequest,
    OptimizeBalancingResult,
    TerritoryQuotaPlanCreate,
    TerritoryQuotaPlanResponse,
)
from app.modules.territory_planning.service import TerritoryPlanningService
from app.shared.schemas import APIResponse

router = APIRouter(prefix="/territory-planning", tags=["Enterprise Territory Balancing, Gini Optimization & Quotas"])


def get_territory_plan_service(session: AsyncSession = Depends(get_db_session)) -> TerritoryPlanningService:
    return TerritoryPlanningService(session)


@router.get(
    "/plans",
    response_model=APIResponse[List[TerritoryQuotaPlanResponse]],
    summary="List fiscal year quota allocation plans",
    dependencies=[Depends(require_permission("organization:read"))],
)
async def list_plans(
    org_id: str = Depends(get_current_organization_id),
    service: TerritoryPlanningService = Depends(get_territory_plan_service),
):
    plans = await service.list_plans(org_id)
    return APIResponse.ok(data=plans)


@router.post(
    "/plans",
    response_model=APIResponse[TerritoryQuotaPlanResponse],
    status_code=status.HTTP_201_CREATED,
    summary="Create territory quota allocation plan",
    dependencies=[Depends(require_permission("organization:admin"))],
)
async def create_plan(
    payload: TerritoryQuotaPlanCreate,
    org_id: str = Depends(get_current_organization_id),
    service: TerritoryPlanningService = Depends(get_territory_plan_service),
):
    plan = await service.create_plan(org_id, payload)
    return APIResponse.created(data=plan)


@router.post(
    "/optimize",
    response_model=APIResponse[OptimizeBalancingResult],
    summary="Calculate Gini coefficient and generate equitable territory distribution",
    dependencies=[Depends(require_permission("organization:read"))],
)
async def optimize_balancing(
    payload: OptimizeBalancingRequest,
    service: TerritoryPlanningService = Depends(get_territory_plan_service),
):
    result = await service.optimize_balancing(payload)
    return APIResponse.ok(data=result)


@router.delete(
    "/plans/{plan_id}",
    response_model=APIResponse[dict],
    summary="Delete territory plan",
    dependencies=[Depends(require_permission("organization:admin"))],
)
async def delete_plan(
    plan_id: str,
    org_id: str = Depends(get_current_organization_id),
    service: TerritoryPlanningService = Depends(get_territory_plan_service),
):
    await service.delete_plan(org_id, plan_id)
    return APIResponse.ok(data={"deleted": True, "plan_id": plan_id})
