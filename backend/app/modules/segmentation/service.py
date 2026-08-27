import re
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.modules.activities.models import Activity
from app.modules.customers.models import Customer, CustomerStatus
from app.modules.invoices.models import Invoice
from app.modules.segmentation.schemas import (
    CustomerSegmentItem,
    CustomerSegmentType,
    NextBestAction,
    NLPSentimentAnalysis,
    SegmentationHubResponse,
    SegmentSummary,
)


class SegmentationAndNBAService:
    """RFM Behavioral Customer Segmentation & Next-Best-Action Recommendation Engine."""

    _completed_nba_ids = set()

    def __init__(self, session: AsyncSession):
        self.session = session

    async def compute_rfm_segments(self, organization_id: str) -> SegmentationHubResponse:
        now = datetime.now(timezone.utc)

        # 1. Fetch Customers
        c_query = select(Customer).where(Customer.organization_id == organization_id)
        c_res = await self.session.execute(c_query)
        customers = c_res.scalars().all()

        # 2. Fetch Invoices & Activities
        i_query = select(Invoice).where(Invoice.organization_id == organization_id)
        i_res = await self.session.execute(i_query)
        invoices = i_res.scalars().all()

        a_query = select(Activity).where(Activity.organization_id == organization_id)
        a_res = await self.session.execute(a_query)
        activities = a_res.scalars().all()

        customer_items: List[CustomerSegmentItem] = []
        seg_groups: Dict[CustomerSegmentType, List[CustomerSegmentItem]] = {
            CustomerSegmentType.CHAMPIONS: [],
            CustomerSegmentType.LOYAL_GROWTH: [],
            CustomerSegmentType.POTENTIAL_HIGH_VALUE: [],
            CustomerSegmentType.AT_RISK_CHURN: [],
            CustomerSegmentType.DORMANT: [],
        }

        for cust in customers:
            # Calculate Recency
            cust_activities = [a for a in activities if a.customer_id == cust.id]
            if cust_activities:
                latest_act = max(
                    (a.created_at for a in cust_activities if a.created_at is not None),
                    default=cust.created_at or now,
                )
                recency_days = max(1, (now - latest_act.replace(tzinfo=timezone.utc if latest_act.tzinfo is None else latest_act.tzinfo)).days)
            else:
                created = cust.created_at or now
                recency_days = max(1, (now - created.replace(tzinfo=timezone.utc if created.tzinfo is None else created.tzinfo)).days)

            # Calculate Frequency & Monetary
            cust_invoices = [i for i in invoices if i.customer_id == cust.id]
            freq_score = len(cust_activities) + len(cust_invoices)
            monetary = (cust.annual_revenue or 0.0) + sum(i.total_amount for i in cust_invoices)

            # Assign Segment
            if cust.status == CustomerStatus.CHURN_RISK or (monetary >= 50000.0 and recency_days > 45):
                seg = CustomerSegmentType.AT_RISK_CHURN
            elif monetary >= 100000.0 and recency_days <= 30:
                seg = CustomerSegmentType.CHAMPIONS
            elif monetary >= 30000.0 and recency_days <= 60:
                seg = CustomerSegmentType.LOYAL_GROWTH
            elif recency_days <= 30:
                seg = CustomerSegmentType.POTENTIAL_HIGH_VALUE
            else:
                seg = CustomerSegmentType.DORMANT

            # Health Score (0–100)
            health = 95 if seg == CustomerSegmentType.CHAMPIONS else (
                85 if seg == CustomerSegmentType.LOYAL_GROWTH else (
                    75 if seg == CustomerSegmentType.POTENTIAL_HIGH_VALUE else (
                        35 if seg == CustomerSegmentType.AT_RISK_CHURN else 45
                    )
                )
            )

            item = CustomerSegmentItem(
                customer_id=cust.id,
                customer_name=cust.name,
                industry=cust.industry,
                annual_revenue=cust.annual_revenue,
                recency_days=recency_days,
                frequency_score=freq_score,
                monetary_score=round(monetary, 2),
                segment=seg,
                health_score=health,
            )
            customer_items.append(item)
            seg_groups[seg].append(item)

        # 3. Build Segment Summaries
        summaries = [
            SegmentSummary(
                segment=CustomerSegmentType.CHAMPIONS,
                label="Champions (VIP)",
                description="High ARR, frequent touchpoints, top enterprise accounts",
                customer_count=len(seg_groups[CustomerSegmentType.CHAMPIONS]),
                total_revenue=sum(c.monetary_score for c in seg_groups[CustomerSegmentType.CHAMPIONS]),
                avg_health_score=round(
                    sum(c.health_score for c in seg_groups[CustomerSegmentType.CHAMPIONS])
                    / max(1, len(seg_groups[CustomerSegmentType.CHAMPIONS])),
                    1,
                ),
                recommended_strategy="Executive sponsorship, co-marketing case studies, multi-year renewals",
            ),
            SegmentSummary(
                segment=CustomerSegmentType.LOYAL_GROWTH,
                label="Loyal Growth",
                description="Consistent buyers with steady expansion velocity",
                customer_count=len(seg_groups[CustomerSegmentType.LOYAL_GROWTH]),
                total_revenue=sum(c.monetary_score for c in seg_groups[CustomerSegmentType.LOYAL_GROWTH]),
                avg_health_score=round(
                    sum(c.health_score for c in seg_groups[CustomerSegmentType.LOYAL_GROWTH])
                    / max(1, len(seg_groups[CustomerSegmentType.LOYAL_GROWTH])),
                    1,
                ),
                recommended_strategy="Cross-sell modular add-ons and premium support packages",
            ),
            SegmentSummary(
                segment=CustomerSegmentType.POTENTIAL_HIGH_VALUE,
                label="Potential High-Value",
                description="Recently acquired high-velocity accounts ready to scale",
                customer_count=len(seg_groups[CustomerSegmentType.POTENTIAL_HIGH_VALUE]),
                total_revenue=sum(c.monetary_score for c in seg_groups[CustomerSegmentType.POTENTIAL_HIGH_VALUE]),
                avg_health_score=round(
                    sum(c.health_score for c in seg_groups[CustomerSegmentType.POTENTIAL_HIGH_VALUE])
                    / max(1, len(seg_groups[CustomerSegmentType.POTENTIAL_HIGH_VALUE])),
                    1,
                ),
                recommended_strategy="Product onboarding workshops and customer success health checks",
            ),
            SegmentSummary(
                segment=CustomerSegmentType.AT_RISK_CHURN,
                label="At-Risk Churn",
                description="High-value accounts with lagging touchpoints and low activity",
                customer_count=len(seg_groups[CustomerSegmentType.AT_RISK_CHURN]),
                total_revenue=sum(c.monetary_score for c in seg_groups[CustomerSegmentType.AT_RISK_CHURN]),
                avg_health_score=round(
                    sum(c.health_score for c in seg_groups[CustomerSegmentType.AT_RISK_CHURN])
                    / max(1, len(seg_groups[CustomerSegmentType.AT_RISK_CHURN])),
                    1,
                ),
                recommended_strategy="Immediate executive intervention and tailored discount retention offers",
            ),
            SegmentSummary(
                segment=CustomerSegmentType.DORMANT,
                label="Dormant Accounts",
                description="Accounts with inactive engagement and low volume",
                customer_count=len(seg_groups[CustomerSegmentType.DORMANT]),
                total_revenue=sum(c.monetary_score for c in seg_groups[CustomerSegmentType.DORMANT]),
                avg_health_score=round(
                    sum(c.health_score for c in seg_groups[CustomerSegmentType.DORMANT])
                    / max(1, len(seg_groups[CustomerSegmentType.DORMANT])),
                    1,
                ),
                recommended_strategy="Automated re-engagement campaigns and newsletter updates",
            ),
        ]

        # 4. Generate Next-Best-Actions
        actions = self._generate_actions(customer_items)

        return SegmentationHubResponse(
            segments=summaries,
            top_next_best_actions=actions,
            customers=customer_items,
        )

    def _generate_actions(self, customers: List[CustomerSegmentItem]) -> List[NextBestAction]:
        actions: List[NextBestAction] = []

        for cust in customers:
            if cust.segment == CustomerSegmentType.AT_RISK_CHURN:
                act_id = f"nba_churn_{cust.customer_id}"
                actions.append(
                    NextBestAction(
                        id=act_id,
                        customer_id=cust.customer_id,
                        customer_name=cust.customer_name,
                        action_type="CHURN_INTERVENTION",
                        title=f"Schedule Emergency Executive Check-in with {cust.customer_name}",
                        reasoning=f"Account has logged 0 activities in {cust.recency_days} days. High revenue at risk (${cust.annual_revenue:,.0f}).",
                        confidence_score=94,
                        priority="URGENT",
                        impact_revenue=cust.annual_revenue,
                        is_completed=act_id in self._completed_nba_ids,
                    )
                )
            elif cust.segment == CustomerSegmentType.CHAMPIONS:
                act_id = f"nba_qbr_{cust.customer_id}"
                actions.append(
                    NextBestAction(
                        id=act_id,
                        customer_id=cust.customer_id,
                        customer_name=cust.customer_name,
                        action_type="SCHEDULE_QBR",
                        title=f"Deliver Strategic QBR & Propose 3-Year Enterprise Extension",
                        reasoning="Champion VIP account with 95+ health score. Ideal candidate for multi-year lock-in.",
                        confidence_score=91,
                        priority="HIGH",
                        impact_revenue=cust.annual_revenue * 1.3,
                        is_completed=act_id in self._completed_nba_ids,
                    )
                )
            elif cust.segment == CustomerSegmentType.POTENTIAL_HIGH_VALUE:
                act_id = f"nba_upsell_{cust.customer_id}"
                actions.append(
                    NextBestAction(
                        id=act_id,
                        customer_id=cust.customer_id,
                        customer_name=cust.customer_name,
                        action_type="CROSS_SELL_EXPANSION",
                        title=f"Introduce Advanced Analytics & Automation Add-on",
                        reasoning=f"High engagement recency ({cust.recency_days}d). Ready for product catalog expansion.",
                        confidence_score=83,
                        priority="MEDIUM",
                        impact_revenue=25000.0,
                        is_completed=act_id in self._completed_nba_ids,
                    )
                )

        # Sort: Urgent first, then highest confidence
        priority_map = {"URGENT": 3, "HIGH": 2, "MEDIUM": 1}
        actions.sort(key=lambda a: (priority_map.get(a.priority, 0), a.confidence_score), reverse=True)
        return actions

    @classmethod
    def analyze_nlp_text(cls, text: str) -> NLPSentimentAnalysis:
        t = text.lower()
        insights: List[str] = []
        entities: List[Dict[str, str]] = []

        # 1. Sentiment Detection
        urgent_words = ["urgent", "asap", "emergency", "critical", "immediately", "outage", "broken"]
        negative_words = ["cancel", "unhappy", "frustrated", "bad", "disappointed", "slow", "expensive", "churn"]
        positive_words = ["love", "great", "excellent", "excited", "happy", "impressive", "renew", "fantastic"]

        is_urgent = any(w in t for w in urgent_words)
        neg_count = sum(1 for w in negative_words if w in t)
        pos_count = sum(1 for w in positive_words if w in t)

        if is_urgent:
            sentiment = "URGENT"
            confidence = 0.95
            insights.append("Urgent tone detected; client requires immediate response")
        elif neg_count > pos_count:
            sentiment = "NEGATIVE"
            confidence = 0.88
            insights.append("Negative sentiment detected; risk of dissatisfaction or churn")
        elif pos_count > 0:
            sentiment = "POSITIVE"
            confidence = 0.92
            insights.append("Strong positive affinity and high satisfaction expressed")
        else:
            sentiment = "NEUTRAL"
            confidence = 0.75
            insights.append("Informative/operational dialogue with balanced tone")

        # 2. Competitor Extraction
        competitors = ["salesforce", "hubspot", "microsoft", "zoho", "pipedrive", "freshsales"]
        for comp in competitors:
            if comp in t:
                entities.append({"type": "COMPETITOR", "text": comp.title()})
                insights.append(f"Competitor mentioned ({comp.title()}); position unique NexusCRM advantages")

        # 3. Budget Extraction
        budget_match = re.search(r"(\$\s*[\d,]+(\.\d+)?|\b\d+k\b|\b\d+\s*thousand\b)", t)
        if budget_match:
            entities.append({"type": "BUDGET_SIGNAL", "text": budget_match.group(0)})
            insights.append(f"Budget parameter detected: '{budget_match.group(0)}'")

        # 4. Decision Maker Mentions
        roles = ["ceo", "cto", "cfo", "vp of sales", "director", "procurement", "decision maker"]
        for r in roles:
            if r in t:
                entities.append({"type": "DECISION_MAKER", "text": r.upper()})
                insights.append(f"Key stakeholder role involved: {r.upper()}")

        return NLPSentimentAnalysis(
            text=text,
            sentiment=sentiment,
            confidence=confidence,
            extracted_entities=entities,
            key_insights=insights,
        )

    def complete_action(self, action_id: str) -> bool:
        self._completed_nba_ids.add(action_id)
        return True
