from typing import Any, Dict, List
from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession
from app.api.dependencies import (
    get_current_organization_id,
    get_db_session,
    require_permission,
)
from app.modules.segmentation.schemas import (
    NextBestAction,
    NLPAnalyzeRequest,
    NLPSentimentAnalysis,
    SegmentationHubResponse,
)
from app.modules.segmentation.service import SegmentationAndNBAService
from app.shared.schemas import APIResponse

router = APIRouter(prefix="/segmentation", tags=["AI Customer Segmentation & Next-Best-Action"])


def get_segmentation_service(session: AsyncSession = Depends(get_db_session)) -> SegmentationAndNBAService:
    return SegmentationAndNBAService(session)


@router.get(
    "/overview",
    response_model=APIResponse[SegmentationHubResponse],
    status_code=status.HTTP_200_OK,
    summary="Get RFM behavioral customer segmentation matrix and Next-Best-Action recommendations",
    dependencies=[Depends(require_permission("customer:read"))],
)
async def get_segmentation_overview(
    org_id: str = Depends(get_current_organization_id),
    service: SegmentationAndNBAService = Depends(get_segmentation_service),
):
    overview = await service.compute_rfm_segments(organization_id=org_id)
    return APIResponse.ok(data=overview)


@router.get(
    "/next-best-actions",
    response_model=APIResponse[List[NextBestAction]],
    status_code=status.HTTP_200_OK,
    summary="List prioritized Next-Best-Action recommendations for sales and success reps",
    dependencies=[Depends(require_permission("customer:read"))],
)
async def get_next_best_actions(
    org_id: str = Depends(get_current_organization_id),
    service: SegmentationAndNBAService = Depends(get_segmentation_service),
):
    overview = await service.compute_rfm_segments(organization_id=org_id)
    return APIResponse.ok(data=overview.top_next_best_actions)


@router.post(
    "/nlp-analyze",
    response_model=APIResponse[NLPSentimentAnalysis],
    status_code=status.HTTP_200_OK,
    summary="Perform NLP sentiment analysis, competitor detection, and budget extraction on activity text",
    dependencies=[Depends(require_permission("customer:read"))],
)
async def analyze_nlp_text(
    payload: NLPAnalyzeRequest,
):
    analysis = SegmentationAndNBAService.analyze_nlp_text(text=payload.text)
    return APIResponse.ok(data=analysis)


@router.post(
    "/nba/{id}/complete",
    response_model=APIResponse[Dict[str, Any]],
    status_code=status.HTTP_200_OK,
    summary="Mark a Next-Best-Action recommendation as completed",
    dependencies=[Depends(require_permission("customer:update"))],
)
async def complete_nba_action(
    id: str,
    service: SegmentationAndNBAService = Depends(get_segmentation_service),
):
    service.complete_action(action_id=id)
    return APIResponse.ok(data={"completed": True, "action_id": id})
