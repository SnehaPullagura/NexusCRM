from typing import List
from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession
from app.api.dependencies import get_current_organization_id, get_db_session, require_permission
from app.modules.customer_health.schemas import (
    CustomerHealthRecordResponse,
    HealthScoreSimulationRequest,
    HealthScoreSimulationResult,
)
from app.modules.customer_health.service import CustomerHealthService
from app.shared.schemas import APIResponse

router = APIRouter(prefix="/customer-health", tags=["Enterprise Automated Customer Health Scoring & Churn Radar"])


def get_health_service(session: AsyncSession = Depends(get_db_session)) -> CustomerHealthService:
    return CustomerHealthService(session)


@router.get(
    "/radar",
    response_model=APIResponse[List[CustomerHealthRecordResponse]],
    summary="List customer health scores, telemetry indicators, and churn risk factors",
    dependencies=[Depends(require_permission("organization:read"))],
)
async def list_health_records(
    org_id: str = Depends(get_current_organization_id),
    service: CustomerHealthService = Depends(get_health_service),
):
    records = await service.list_records(org_id)
    return APIResponse.ok(data=records)


@router.post(
    "/simulate",
    response_model=APIResponse[HealthScoreSimulationResult],
    summary="Simulate customer health score from adoption and support metrics",
    dependencies=[Depends(require_permission("organization:read"))],
)
async def simulate_health_score(
    payload: HealthScoreSimulationRequest,
    service: CustomerHealthService = Depends(get_health_service),
):
    result = service.simulate_health_score(payload)
    return APIResponse.ok(data=result)
