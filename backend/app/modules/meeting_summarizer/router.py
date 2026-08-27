from typing import List
from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession
from app.api.dependencies import get_current_organization_id, get_db_session, require_permission
from app.modules.meeting_summarizer.schemas import (
    MeetingSummaryCreate,
    MeetingSummaryResponse,
)
from app.modules.meeting_summarizer.service import MeetingSummarizerService
from app.shared.schemas import APIResponse

router = APIRouter(prefix="/meeting-summarizer", tags=["Enterprise AI Meeting Summarizer & Action Item Extractor"])


def get_meeting_service(session: AsyncSession = Depends(get_db_session)) -> MeetingSummarizerService:
    return MeetingSummarizerService(session)


@router.get(
    "/summaries",
    response_model=APIResponse[List[MeetingSummaryResponse]],
    summary="List executive meeting summaries, decisions, and action items",
    dependencies=[Depends(require_permission("organization:read"))],
)
async def list_summaries(
    org_id: str = Depends(get_current_organization_id),
    service: MeetingSummarizerService = Depends(get_meeting_service),
):
    summaries = await service.list_summaries(org_id)
    return APIResponse.ok(data=summaries)


@router.post(
    "/summarize",
    response_model=APIResponse[MeetingSummaryResponse],
    status_code=status.HTTP_201_CREATED,
    summary="Generate AI summary, key decisions, and action items from call transcript",
    dependencies=[Depends(require_permission("organization:read"))],
)
async def summarize_meeting(
    payload: MeetingSummaryCreate,
    org_id: str = Depends(get_current_organization_id),
    service: MeetingSummarizerService = Depends(get_meeting_service),
):
    res = await service.summarize_meeting(org_id, payload)
    return APIResponse.created(data=res)
