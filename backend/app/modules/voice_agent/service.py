import uuid
from datetime import datetime, timezone
import logging
from typing import Any, Dict, List, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from app.modules.voice_agent.models import LiveCallCue, ObjectionType
from app.modules.voice_agent.repository import VoiceAgentRepository
from app.modules.voice_agent.schemas import (
    AnalyzeSnippetRequest,
    LiveCallCueResponse,
    RepSpeechMetrics,
)

logger = logging.getLogger("NexusCRM.VoiceAgent.Service")

SAMPLE_CUES = [
    {
        "snippet": "We currently have an enterprise agreement with Salesforce that doesn't expire until next year.",
        "type": ObjectionType.COMPETITOR_MENTION,
        "rebuttal": "Acknowledge investment, pivot to our zero-downtime parallel CPQ migration bridge and buyout credit program.",
        "confidence": 0.94,
    },
    {
        "snippet": "Our InfoSec team is strict about SOC 2 and where our European customer PII is hosted.",
        "type": ObjectionType.SECURITY_COMPLIANCE,
        "rebuttal": "Reference our real-time SOC 2 Continuous Compliance Portal and Frankfurt AWS/GCP data residency guarantees.",
        "confidence": 0.96,
    },
]


class VoiceAgentService:
    def __init__(self, session: AsyncSession):
        self.session = session
        self.repo = VoiceAgentRepository(session)

    async def list_cues(self, org_id: str, call_id: Optional[str] = None) -> List[LiveCallCueResponse]:
        cues = await self.repo.list_cues(org_id, call_id=call_id)
        if not cues:
            for s in SAMPLE_CUES:
                c = LiveCallCue(
                    id=str(uuid.uuid4()),
                    organization_id=org_id,
                    call_id=call_id or "call_live_01",
                    transcript_snippet=s["snippet"],
                    objection_type=s["type"],
                    suggested_rebuttal=s["rebuttal"],
                    confidence_score=s["confidence"],
                )
                await self.repo.save_cue(c)
            cues = await self.repo.list_cues(org_id, call_id=call_id)

        return [LiveCallCueResponse.model_validate(c) for c in cues]

    async def analyze_snippet(self, org_id: str, payload: AnalyzeSnippetRequest) -> LiveCallCueResponse:
        cue = LiveCallCue(
            id=str(uuid.uuid4()),
            organization_id=org_id,
            call_id=payload.call_id,
            transcript_snippet=payload.transcript_snippet,
            objection_type=ObjectionType.PRICING_BUDGET,
            suggested_rebuttal="Emphasize 14-day payback period and 40% reduction in total cost of ownership compared to legacy stack.",
            confidence_score=0.91,
        )
        saved = await self.repo.save_cue(cue)
        return LiveCallCueResponse.model_validate(saved)

    def get_speech_metrics(self) -> RepSpeechMetrics:
        return RepSpeechMetrics()
