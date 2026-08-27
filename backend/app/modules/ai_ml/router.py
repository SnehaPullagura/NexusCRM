from typing import Any, Dict
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from app.api.dependencies import (
    get_current_organization_id,
    get_db_session,
    require_permission,
)
from app.modules.ai_ml.schemas import (
    AIIntelligenceHubResponse,
    DealWinProbabilityPrediction,
    LeadScorePrediction,
)
from app.modules.ai_ml.service import AIMLService
from app.shared.schemas import APIResponse

router = APIRouter(prefix="/ai-insights", tags=["AI & Machine Learning Engine"])


def get_ai_service(session: AsyncSession = Depends(get_db_session)) -> AIMLService:
    return AIMLService(session)


@router.get(
    "/overview",
    response_model=APIResponse[AIIntelligenceHubResponse],
    status_code=status.HTTP_200_OK,
    summary="Get AI Decision Support Hub overview, ML model metadata, and batch score predictions",
    dependencies=[Depends(require_permission("opportunity:read"))],
)
async def get_ai_overview(
    org_id: str = Depends(get_current_organization_id),
    service: AIMLService = Depends(get_ai_service),
):
    overview = await service.get_intelligence_hub_overview(organization_id=org_id)
    return APIResponse.ok(data=overview)


@router.get(
    "/score-lead/{id}",
    response_model=APIResponse[LeadScorePrediction],
    status_code=status.HTTP_200_OK,
    summary="Predict ML conversion score and explainable positive/negative factors for a lead",
    dependencies=[Depends(require_permission("lead:read"))],
)
async def score_lead(
    id: str,
    org_id: str = Depends(get_current_organization_id),
    service: AIMLService = Depends(get_ai_service),
):
    prediction = await service.score_lead(lead_id=id, organization_id=org_id)
    if not prediction:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Lead not found")
    return APIResponse.ok(data=prediction)


@router.get(
    "/predict-deal/{id}",
    response_model=APIResponse[DealWinProbabilityPrediction],
    status_code=status.HTTP_200_OK,
    summary="Predict deal win probability percentage and risk classification",
    dependencies=[Depends(require_permission("opportunity:read"))],
)
async def predict_deal(
    id: str,
    org_id: str = Depends(get_current_organization_id),
    service: AIMLService = Depends(get_ai_service),
):
    prediction = await service.predict_deal_win_probability(opportunity_id=id, organization_id=org_id)
    if not prediction:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Opportunity not found")
    return APIResponse.ok(data=prediction)


@router.post(
    "/retrain",
    response_model=APIResponse[Dict[str, Any]],
    status_code=status.HTTP_200_OK,
    summary="Trigger automated scikit-learn machine learning model retraining pipeline",
    dependencies=[Depends(require_permission("organization:update"))],
)
async def retrain_models(
    service: AIMLService = Depends(get_ai_service),
):
    result = service.retrain_models()
    return APIResponse.ok(data=result)
