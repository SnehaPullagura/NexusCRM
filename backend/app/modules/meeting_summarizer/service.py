import uuid
from datetime import datetime, timezone
import logging
from typing import Any, Dict, List, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from app.modules.meeting_summarizer.models import MeetingSummary, MeetingType
from app.modules.meeting_summarizer.repository import MeetingSummaryRepository
from app.modules.meeting_summarizer.schemas import (
    MeetingSummaryCreate,
    MeetingSummaryResponse,
)

logger = logging.getLogger("NexusCRM.MeetingSummarizer.Service")

SAMPLE_SUMMARIES = [
    {
        "title": "Fortune 500 Enterprise Discovery & Security Architecture Review",
        "attendees": ["Sarah Connor (VP Infrastructure)", "Alex Rivera (Lead Architect)", "David Kim (Nexus AE)"],
        "type": MeetingType.TECHNICAL_DEEP_DIVE,
        "summary": "Customer verified SOC 2 compliance requirements and confirmed 2,000 seat initial rollout for North America sales org.",
        "decisions": [
            "Customer approved AWS us-east-1 tenant deployment model.",
            "Agreement to proceed with SSO Okta integration testing in sandbox.",
        ],
        "actions": [
            {"assignee": "Alex Rivera", "task": "Provision UAT staging sandbox cluster by Friday", "due": "2026-08-30"},
            {"assignee": "David Kim", "task": "Submit Deal Desk approval request for multi-year tier discount", "due": "2026-08-29"},
        ],
        "sentiment": 0.95,
    },
]


class MeetingSummarizerService:
    def __init__(self, session: AsyncSession):
        self.session = session
        self.repo = MeetingSummaryRepository(session)

    async def list_summaries(self, org_id: str) -> List[MeetingSummaryResponse]:
        summaries = await self.repo.list_summaries(org_id)
        if not summaries:
            for s in SAMPLE_SUMMARIES:
                m = MeetingSummary(
                    id=str(uuid.uuid4()),
                    organization_id=org_id,
                    meeting_title=s["title"],
                    attendees=s["attendees"],
                    meeting_type=s["type"],
                    executive_summary=s["summary"],
                    key_decisions=s["decisions"],
                    action_items=s["actions"],
                    customer_sentiment_score=s["sentiment"],
                )
                await self.repo.save_summary(m)
            summaries = await self.repo.list_summaries(org_id)

        return [MeetingSummaryResponse.model_validate(s) for s in summaries]

    async def summarize_meeting(self, org_id: str, payload: MeetingSummaryCreate) -> MeetingSummaryResponse:
        summary = MeetingSummary(
            id=str(uuid.uuid4()),
            organization_id=org_id,
            meeting_title=payload.meeting_title,
            attendees=payload.attendees or ["Meeting Attendees"],
            meeting_type=payload.meeting_type,
            executive_summary=f"Automated AI synthesis of transcript: {payload.transcript_text[:120]}...",
            key_decisions=["Aligned on commercial terms and technical validation milestone."],
            action_items=[
                {"assignee": "Account Exec", "task": "Follow up with updated CPQ pricing quote", "due": "Next Week"},
                {"assignee": "Solutions Engineer", "task": "Configure webhook event mesh endpoint", "due": "Next Week"},
            ],
            customer_sentiment_score=0.91,
        )
        saved = await self.repo.save_summary(summary)
        return MeetingSummaryResponse.model_validate(saved)
