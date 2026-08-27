from typing import List
from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession
from app.api.dependencies import (
    get_current_organization_id,
    get_db_session,
    require_permission,
)
from app.modules.forecasting.schemas import (
    ForecastingStudioResponse,
    PipelineAnomaly,
    ScenarioSimulationRequest,
    ScenarioSimulationResult,
)
from app.modules.forecasting.service import ForecastingAndAnomalyService
from app.shared.schemas import APIResponse

router = APIRouter(prefix="/forecasting", tags=["AI Revenue Forecasting & Anomaly Detection"])


def get_forecasting_service(session: AsyncSession = Depends(get_db_session)) -> ForecastingAndAnomalyService:
    return ForecastingAndAnomalyService(session)


@router.get(
    "/studio",
    response_model=APIResponse[ForecastingStudioResponse],
    status_code=status.HTTP_200_OK,
    summary="Get Monte Carlo 1,000-run revenue forecast, pipeline anomaly detections, and executive briefing",
    dependencies=[Depends(require_permission("opportunity:read"))],
)
async def get_forecasting_studio_data(
    org_id: str = Depends(get_current_organization_id),
    service: ForecastingAndAnomalyService = Depends(get_forecasting_service),
):
    studio_data = await service.get_forecasting_studio_overview(organization_id=org_id)
    return APIResponse.ok(data=studio_data)


@router.post(
    "/scenario",
    response_model=APIResponse[ScenarioSimulationResult],
    status_code=status.HTTP_200_OK,
    summary="Run interactive What-If scenario simulation modifying win rate, deal size, and sales cycle duration",
    dependencies=[Depends(require_permission("opportunity:read"))],
)
async def simulate_what_if_scenario(
    payload: ScenarioSimulationRequest,
    org_id: str = Depends(get_current_organization_id),
    service: ForecastingAndAnomalyService = Depends(get_forecasting_service),
):
    result = await service.simulate_scenario(organization_id=org_id, request=payload)
    return APIResponse.ok(data=result)
