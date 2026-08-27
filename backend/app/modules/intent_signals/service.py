import uuid
from datetime import datetime, timezone
import logging
from typing import Any, Dict, List, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.exceptions import EntityNotFoundException, ValidationException
from app.modules.intent_signals.models import BuyerIntentSignal, IntentSurgeLevel
from app.modules.intent_signals.repository import IntentSignalsRepository
from app.modules.intent_signals.schemas import (
    BuyerIntentSignalResponse,
    DomainEnrichmentRequest,
    DomainEnrichmentResponse,
)

logger = logging.getLogger("NexusCRM.IntentSignals.Service")

SAMPLE_SIGNALS = [
    {
        "domain": "databricks.com",
        "company_name": "Databricks Inc.",
        "intent_score": 94,
        "surge_level": IntentSurgeLevel.SURGING,
        "topics": ["Enterprise CPQ", "Multi-Tenant CRM Architecture", "SOC2 Data Governance"],
        "stack": ["AWS", "Kubernetes", "Snowflake", "Okta", "Salesforce"],
        "employees": 6500,
        "industry": "Data & AI Platforms",
    },
    {
        "domain": "stripe.com",
        "company_name": "Stripe Payments",
        "intent_score": 88,
        "surge_level": IntentSurgeLevel.HIGH,
        "topics": ["Revenue Operations", "SaaS Billing Automation", "API Webhook Security"],
        "stack": ["AWS", "PostgreSQL", "Ruby", "TypeScript", "Redis"],
        "employees": 8000,
        "industry": "Financial Technology",
    },
]


class IntentSignalsService:
    def __init__(self, session: AsyncSession):
        self.session = session
        self.repo = IntentSignalsRepository(session)

    async def list_signals(self, org_id: str) -> List[BuyerIntentSignalResponse]:
        signals = await self.repo.list_signals(org_id)
        if not signals:
            for s in SAMPLE_SIGNALS:
                sig = BuyerIntentSignal(
                    id=str(uuid.uuid4()),
                    organization_id=org_id,
                    company_domain=s["domain"],
                    company_name=s["company_name"],
                    intent_score=s["intent_score"],
                    surge_level=s["surge_level"],
                    researched_topics=s["topics"],
                    technographic_stack=s["stack"],
                    estimated_employee_count=s["employees"],
                    industry=s["industry"],
                    headquarters_country="United States",
                    last_surged_at=datetime.now(timezone.utc),
                )
                await self.repo.save_signal(sig)
            signals = await self.repo.list_signals(org_id)

        return [BuyerIntentSignalResponse.model_validate(s) for s in signals]

    async def enrich_domain(self, payload: DomainEnrichmentRequest) -> DomainEnrichmentResponse:
        domain = payload.domain.lower().strip()
        return DomainEnrichmentResponse(
            domain=domain,
            company_name=f"{domain.split('.')[0].capitalize()} Technologies",
            intent_score=85,
            surge_level="HIGH",
            industry="Enterprise Technology & Cloud Services",
            employee_count=1250,
            technologies_detected=["AWS", "FastAPI", "React", "PostgreSQL", "Tailwind CSS"],
            research_topics=["CRM Migration", "CPQ Rules Engine", "Sales Automation"],
        )
