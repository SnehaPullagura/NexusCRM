from typing import Any, Dict
from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession
from app.api.dependencies import (
    get_current_organization_id,
    get_db_session,
    require_permission,
)
from app.modules.copilot.schemas import (
    CopilotChatRequest,
    CopilotChatResponse,
    SmartComposeRequest,
    SmartComposeResponse,
    SummarizeNoteRequest,
    SummarizedNoteResponse,
)
from app.modules.copilot.service import CopilotService
from app.shared.schemas import APIResponse

router = APIRouter(prefix="/copilot", tags=["AI Copilot & Conversational CRM"])


def get_copilot_service(session: AsyncSession = Depends(get_db_session)) -> CopilotService:
    return CopilotService(session)


@router.post(
    "/chat",
    response_model=APIResponse[CopilotChatResponse],
    status_code=status.HTTP_200_OK,
    summary="Chat with Nexus Copilot AI assistant over real-time CRM data and pipelines",
    dependencies=[Depends(require_permission("customer:read"))],
)
async def copilot_chat(
    payload: CopilotChatRequest,
    org_id: str = Depends(get_current_organization_id),
    service: CopilotService = Depends(get_copilot_service),
):
    response = await service.chat(request=payload, organization_id=org_id)
    return APIResponse.ok(data=response)


@router.post(
    "/summarize-notes",
    response_model=APIResponse[SummarizedNoteResponse],
    status_code=status.HTTP_200_OK,
    summary="Summarize call notes and meeting transcripts into structured action items and follow-up email drafts",
    dependencies=[Depends(require_permission("customer:read"))],
)
async def summarize_notes(
    payload: SummarizeNoteRequest,
):
    summary = CopilotService.summarize_meeting_notes(request=payload)
    return APIResponse.ok(data=summary)


@router.post(
    "/smart-compose",
    response_model=APIResponse[SmartComposeResponse],
    status_code=status.HTTP_200_OK,
    summary="Generate personalized B2B outreach emails, post-demo recaps, and objection handling responses",
    dependencies=[Depends(require_permission("customer:read"))],
)
async def smart_compose_email(
    payload: SmartComposeRequest,
):
    email = CopilotService.generate_smart_compose(request=payload)
    return APIResponse.ok(data=email)
