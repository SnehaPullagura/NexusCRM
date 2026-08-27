from typing import List, Optional
from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.ext.asyncio import AsyncSession
from app.api.dependencies import get_current_organization_id, get_db_session, require_permission
from app.modules.voice_agent.schemas import (
    AnalyzeSnippetRequest,
    LiveCallCueResponse,
    RepSpeechMetrics,
)
from app.modules.voice_agent.service import VoiceAgentService
from app.shared.schemas import APIResponse

router = APIRouter(prefix="/voice-agent", tags=["Enterprise Real-Time AI Voice Agent & Call Coaching"])


def get_voice_agent_service(session: AsyncSession = Depends(get_db_session)) -> VoiceAgentService:
    return VoiceAgentService(session)


@router.get(
    "/cues",
    response_model=APIResponse[List[LiveCallCueResponse]],
    summary="List live real-time objection handling cues and AI suggestions",
    dependencies=[Depends(require_permission("organization:read"))],
)
async def list_cues(
    call_id: Optional[str] = Query(default=None),
    org_id: str = Depends(get_current_organization_id),
    service: VoiceAgentService = Depends(get_voice_agent_service),
):
    cues = await service.list_cues(org_id, call_id=call_id)
    return APIResponse.ok(data=cues)


@router.post(
    "/analyze-snippet",
    response_model=APIResponse[LiveCallCueResponse],
    summary="Analyze live audio transcript snippet for objections",
    dependencies=[Depends(require_permission("organization:read"))],
)
async def analyze_snippet(
    payload: AnalyzeSnippetRequest,
    org_id: str = Depends(get_current_organization_id),
    service: VoiceAgentService = Depends(get_voice_agent_service),
):
    cue = await service.analyze_snippet(org_id, payload)
    return APIResponse.ok(data=cue)


@router.get(
    "/speech-metrics",
    response_model=APIResponse[RepSpeechMetrics],
    summary="Get real-time speech velocity (WPM), talk/listen ratio and sentiment radar",
    dependencies=[Depends(require_permission("organization:read"))],
)
async def get_speech_metrics(
    service: VoiceAgentService = Depends(get_voice_agent_service),
):
    return APIResponse.ok(data=service.get_speech_metrics())
