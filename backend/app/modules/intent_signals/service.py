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

    @staticmethod
    def calculate_intent_velocity(
        recent_scores: List[float],
        baseline_score: float = 50.0,
    ) -> Dict[str, Any]:
        """
        Calculate intent velocity (rate of change / acceleration in buyer interest signals).
        Velocity > 1.5 indicates an active, rapidly intensifying buying evaluation cycle.
        """
        if not recent_scores:
            return {
                "recent_average": baseline_score,
                "baseline_score": baseline_score,
                "velocity_ratio": 1.0,
                "is_accelerating": False,
                "trend": "FLAT",
            }

        recent_avg = sum(recent_scores) / len(recent_scores)
        velocity_ratio = round(recent_avg / max(1.0, baseline_score), 2)
        is_accelerating = velocity_ratio >= 1.25

        if velocity_ratio >= 1.5:
            trend = "SURGING_RAPID"
        elif velocity_ratio >= 1.25:
            trend = "ACCELERATING"
        elif velocity_ratio >= 0.9:
            trend = "STEADY"
        else:
            trend = "DECELERATING"

        return {
            "recent_average": round(recent_avg, 1),
            "baseline_score": round(baseline_score, 1),
            "velocity_ratio": velocity_ratio,
            "is_accelerating": is_accelerating,
            "trend": trend,
        }

    @staticmethod
    def evaluate_surge_qualification(
        intent_score: float,
        velocity_score: float,
        employee_count: int,
        industry: str,
        target_industries: Optional[List[str]] = None,
        min_employees: int = 50,
    ) -> Dict[str, Any]:
        """
        Evaluate if a surging account matches the Ideal Customer Profile (ICP)
        and qualifies for instant BDR/SDR routing.
        """
        target_inds = [i.lower() for i in (target_industries or [])]
        industry_match = not target_inds or any(t in industry.lower() for t in target_inds)
        size_match = employee_count >= min_employees

        icp_qualified = industry_match and size_match
        high_intent = intent_score >= 80.0 and velocity_score >= 1.2

        if high_intent and icp_qualified:
            tier = "TIER_1_INSTANT_OUTBOUND"
            action = "Dispatch immediate BDR personalized sequence & executive LinkedIn connection"
            priority = "URGENT"
        elif high_intent and not icp_qualified:
            tier = "TIER_2_NURTURE_SURGE"
            action = "Enroll in automated marketing drip campaign"
            priority = "MEDIUM"
        elif not high_intent and icp_qualified:
            tier = "TIER_3_MONITOR_ICP"
            action = "Monitor for future intent signal escalation"
            priority = "LOW"
        else:
            tier = "UNQUALIFIED"
            action = "No action required"
            priority = "LOW"

        return {
            "intent_score": intent_score,
            "velocity_score": velocity_score,
            "icp_qualified": icp_qualified,
            "qualification_tier": tier,
            "recommended_action": action,
            "dispatch_priority": priority,
        }
