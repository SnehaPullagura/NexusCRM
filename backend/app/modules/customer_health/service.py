import uuid
from datetime import datetime, timezone
import logging
from typing import Any, Dict, List, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from app.modules.customer_health.models import CustomerHealthRecord, HealthCategory
from app.modules.customer_health.repository import CustomerHealthRepository
from app.modules.customer_health.schemas import (
    CustomerHealthRecordResponse,
    HealthScoreSimulationRequest,
    HealthScoreSimulationResult,
)

logger = logging.getLogger("NexusCRM.CustomerHealth.Service")

SAMPLE_HEALTH_RECORDS = [
    {
        "customer_id": "cust_acme_corp",
        "name": "Acme Global Industries",
        "score": 94,
        "category": HealthCategory.CHAMPION,
        "utilization": 98.5,
        "urgency": "NONE",
        "days": 0,
        "nps": 10,
        "risks": [],
        "playbook": "Prime candidate for multi-year enterprise expansion tier and executive advisory board invitation.",
    },
    {
        "customer_id": "cust_starlight_tech",
        "name": "Starlight Cloud Technologies",
        "score": 48,
        "category": HealthCategory.AT_RISK,
        "utilization": 42.0,
        "urgency": "HIGH",
        "days": 12,
        "nps": 5,
        "risks": ["Low seat utilization (<50%)", "Open P1 integration ticket", "Executive sponsor departed"],
        "playbook": "Trigger Executive Sponsor Alignment Playbook: CSM VP outreach and complimentary TAM architecture review.",
    },
]


class CustomerHealthService:
    def __init__(self, session: AsyncSession):
        self.session = session
        self.repo = CustomerHealthRepository(session)

    async def list_records(self, org_id: str) -> List[CustomerHealthRecordResponse]:
        records = await self.repo.list_records(org_id)
        if not records:
            for s in SAMPLE_HEALTH_RECORDS:
                r = CustomerHealthRecord(
                    id=str(uuid.uuid4()),
                    organization_id=org_id,
                    customer_id=s["customer_id"],
                    customer_name=s["name"],
                    composite_health_score=s["score"],
                    health_category=s["category"],
                    license_utilization_pct=s["utilization"],
                    support_ticket_urgency=s["urgency"],
                    days_since_last_login=s["days"],
                    nps_score=s["nps"],
                    risk_factors=s["risks"],
                    suggested_playbook_action=s["playbook"],
                )
                await self.repo.save_record(r)
            records = await self.repo.list_records(org_id)

        return [CustomerHealthRecordResponse.model_validate(r) for r in records]

    def simulate_health_score(self, payload: HealthScoreSimulationRequest) -> HealthScoreSimulationResult:
        score = 100
        score -= max(0, int((100 - payload.license_utilization_pct) * 0.4))
        score -= payload.open_p1_tickets * 20
        score -= min(30, payload.days_since_last_login * 3)
        if payload.nps_score < 7:
            score -= (7 - payload.nps_score) * 5

        score = max(0, min(100, score))

        if score >= 85:
            cat = HealthCategory.CHAMPION
            risk = "VERY_LOW"
            action = "Upsell expansion pipeline & reference customer invite"
        elif score >= 70:
            cat = HealthCategory.HEALTHY
            risk = "LOW"
            action = "Standard quarterly business review cadence"
        elif score >= 50:
            cat = HealthCategory.NEUTRAL
            risk = "MEDIUM"
            action = "Schedule CS check-in call on product adoption"
        else:
            cat = HealthCategory.AT_RISK
            risk = "HIGH_CHURN_RISK"
            action = "Immediate VP of Customer Success escalation & rescue plan"

        return HealthScoreSimulationResult(
            calculated_health_score=score,
            health_category=cat,
            risk_level=risk,
            recommended_action=action,
        )
