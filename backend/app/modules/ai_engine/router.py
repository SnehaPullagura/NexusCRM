from typing import List
from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession
from app.api.dependencies import get_current_organization_id, get_db_session, require_permission
from app.modules.ai_engine.schemas import (
    CustomerChurnAlertResponse,
    PredictiveDealScoreResponse,
    ScoreDealRequest,
)
from app.modules.ai_engine.service import AIEngineService
from app.shared.schemas import APIResponse

router = APIRouter(prefix="/ai-engine", tags=["Enterprise Predictive AI, Deal Win Scoring & Churn Early-Warning"])


def get_ai_engine_service(session: AsyncSession = Depends(get_db_session)) -> AIEngineService:
    return AIEngineService(session)


@router.post(
    "/score-deal",
    response_model=APIResponse[PredictiveDealScoreResponse],
    summary="Predict deal win probability and generate prescriptive next steps",
    dependencies=[Depends(require_permission("organization:read"))],
)
async def score_opportunity(
    payload: ScoreDealRequest,
    org_id: str = Depends(get_current_organization_id),
    service: AIEngineService = Depends(get_ai_engine_service),
):
    score = await service.score_opportunity(org_id, payload)
    return APIResponse.ok(data=score)


@router.get(
    "/churn-alerts",
    response_model=APIResponse[List[CustomerChurnAlertResponse]],
    summary="List active machine learning customer churn early-warning signals",
    dependencies=[Depends(require_permission("organization:read"))],
)
async def list_churn_alerts(
    org_id: str = Depends(get_current_organization_id),
    service: AIEngineService = Depends(get_ai_engine_service),
):
    alerts = await service.list_churn_alerts(org_id)
    return APIResponse.ok(data=alerts)
