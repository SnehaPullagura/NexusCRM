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

    @staticmethod
    def predict_churn_probability(
        health_score: float,
        days_to_renewal: int = 90,
        annual_contract_value: float = 0.0,
    ) -> Dict[str, Any]:
        """
        Calculate churn risk probability percentage and financial ARR at risk.
        Health score impact: Low health (<50) significantly compounds as renewal date approaches (<90 days).
        """
        # Base risk from health deficit
        health_deficit = max(0.0, (100.0 - health_score) / 100.0)
        base_probability = (health_deficit ** 1.5) * 100.0

        # Proximity multiplier (accounts within 90 days of renewal have higher conversion to actual churn)
        if days_to_renewal <= 30:
            proximity_mult = 1.35
        elif days_to_renewal <= 90:
            proximity_mult = 1.20
        elif days_to_renewal <= 180:
            proximity_mult = 1.0
        else:
            proximity_mult = 0.80

        churn_prob_pct = min(100.0, max(1.0, base_probability * proximity_mult))
        arr_at_risk = round((churn_prob_pct / 100.0) * annual_contract_value, 2)

        return {
            "health_score": round(health_score, 1),
            "days_to_renewal": days_to_renewal,
            "churn_probability_percentage": round(churn_prob_pct, 1),
            "annual_contract_value": round(annual_contract_value, 2),
            "weighted_arr_at_risk": arr_at_risk,
            "requires_executive_intervention": churn_prob_pct >= 40.0 and days_to_renewal <= 90,
        }

    @staticmethod
    def generate_retention_playbook(
        health_score: float,
        risk_factors: List[str],
    ) -> Dict[str, Any]:
        """
        Generate targeted, prioritized remediation action steps based on identified risk factors.
        """
        remediation_steps = []
        sla_hours = 24 if health_score < 50 else 72

        for rf in risk_factors:
            rf_lower = rf.lower()
            if "utilization" in rf_lower or "adoption" in rf_lower:
                remediation_steps.append({
                    "action": "Deploy Product Specialist for feature enablement & admin training",
                    "priority": "HIGH",
                    "owner": "Customer Success Engineer",
                })
            elif "p1" in rf_lower or "ticket" in rf_lower or "bug" in rf_lower:
                remediation_steps.append({
                    "action": "Escalate support ticket to Engineering Lead for hotfix resolution",
                    "priority": "URGENT",
                    "owner": "Tier 3 Technical Support",
                })
            elif "sponsor" in rf_lower or "executive" in rf_lower:
                remediation_steps.append({
                    "action": "Initiate VP-to-VP outreach to identify new executive champion",
                    "priority": "HIGH",
                    "owner": "VP of Customer Success",
                })
            else:
                remediation_steps.append({
                    "action": f"Schedule proactive health assessment: '{rf}'",
                    "priority": "MEDIUM",
                    "owner": "Account Manager",
                })

        if not remediation_steps:
            remediation_steps.append({
                "action": "Maintain standard quarterly review cadence and check adoption metrics",
                "priority": "LOW",
                "owner": "Account Executive",
            })

        return {
            "health_score": health_score,
            "risk_factors_count": len(risk_factors),
            "remediation_sla_hours": sla_hours,
            "remediation_steps": remediation_steps,
        }
