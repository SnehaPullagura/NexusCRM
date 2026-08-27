from datetime import datetime, timedelta, timezone
from typing import List, Optional, Sequence
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload
from app.core.exceptions import EntityNotFoundException
from app.core.logging import logger
from app.modules.activities.models import Activity
from app.modules.activities.repository import ActivityRepository
from app.modules.communications.models import CommunicationMessage
from app.modules.communications.repository import MessageRepository
from app.modules.customers.models import Customer
from app.modules.customers.repository import CustomerRepository
from app.modules.customer_journey.schemas import (
    CustomerHealthBreakdown,
    CustomerJourneyResponse,
    HealthStatus,
    JourneyEvent,
    JourneyEventType,
    JourneyOverviewStats,
)
from app.modules.invoices.models import Invoice, InvoiceStatus
from app.modules.invoices.repository import InvoiceRepository
from app.modules.opportunities.models import Opportunity, OpportunityStatus
from app.modules.opportunities.repository import OpportunityRepository
from app.modules.quotes.models import Quote, QuoteStatus
from app.modules.quotes.repository import QuoteRepository
from app.modules.tasks.models import Task, TaskStatus
from app.modules.tasks.repository import TaskRepository


class CustomerJourneyService:
    """Service consolidating cross-domain customer touchpoints and deterministic health scoring."""

    def __init__(self, session: AsyncSession):
        self.session = session
        self.customer_repo = CustomerRepository(session)
        self.activity_repo = ActivityRepository(session)
        self.opportunity_repo = OpportunityRepository(session)
        self.quote_repo = QuoteRepository(session)
        self.invoice_repo = InvoiceRepository(session)
        self.task_repo = TaskRepository(session)
        self.message_repo = MessageRepository(session)

    async def compute_customer_health(
        self,
        customer_id: str,
        organization_id: str,
    ) -> CustomerHealthBreakdown:
        """Computes deterministic health score (0-100) and diagnostic risk signals."""
        customer = await self.customer_repo.get_by_id_scoped(customer_id, organization_id)
        if not customer:
            raise EntityNotFoundException("Customer", customer_id)

        now = datetime.now(timezone.utc)
        positive_signals: List[str] = []
        risk_factors: List[str] = []

        # 1. Activity Engagement Score (0 - 30)
        engagement_score = 0
        act_query = (
            select(Activity)
            .where(
                Activity.customer_id == customer_id,
                Activity.organization_id == organization_id,
            )
            .order_by(Activity.created_at.desc())
        )
        act_res = await self.session.execute(act_query)
        activities = act_res.scalars().all()

        if activities:
            latest_act = activities[0].created_at
            latest_tz = latest_act if latest_act.tzinfo else latest_act.replace(tzinfo=timezone.utc)
            days_since = (now - latest_tz).days

            if days_since <= 7:
                engagement_score += 15
                positive_signals.append(f"High touchpoint recency (last active {days_since}d ago)")
            elif days_since <= 14:
                engagement_score += 10
                positive_signals.append("Active interaction within last 2 weeks")
            elif days_since <= 30:
                engagement_score += 5
            else:
                risk_factors.append(f"Stale account engagement (no touchpoints in {days_since} days)")

            if len(activities) >= 5:
                engagement_score += 10
                positive_signals.append(f"High engagement frequency ({len(activities)} recorded touchpoints)")
            elif len(activities) >= 2:
                engagement_score += 5

            # Multi-channel touchpoint variety
            types = {a.activity_type for a in activities}
            if len(types) >= 2:
                engagement_score += 5
        else:
            risk_factors.append("Zero recorded activity touchpoints")

        engagement_score = min(30, max(0, engagement_score))

        # 2. Pipeline & Opportunities Score (0 - 25)
        pipeline_score = 0
        opp_query = select(Opportunity).where(
            Opportunity.customer_id == customer_id,
            Opportunity.organization_id == organization_id,
        )
        opp_res = await self.session.execute(opp_query)
        opportunities = opp_res.scalars().all()

        won_opps = [o for o in opportunities if o.status == OpportunityStatus.WON]
        open_opps = [o for o in opportunities if o.status == OpportunityStatus.OPEN]

        if won_opps:
            pipeline_score += 15
            total_won = sum(o.amount for o in won_opps)
            positive_signals.append(f"Closed-won deals value: ${total_won:,.2f}")

        if open_opps:
            pipeline_score += 10
            positive_signals.append(f"{len(open_opps)} active sales opportunity in pipeline")
        elif not won_opps:
            pipeline_score += 5

        pipeline_score = min(25, max(0, pipeline_score))

        # 3. Payment & Billing Score (0 - 25)
        payment_score = 0
        inv_query = select(Invoice).where(
            Invoice.customer_id == customer_id,
            Invoice.organization_id == organization_id,
        )
        inv_res = await self.session.execute(inv_query)
        invoices = inv_res.scalars().all()

        if invoices:
            overdue_invs = [i for i in invoices if i.is_overdue]
            paid_invs = [i for i in invoices if i.status == InvoiceStatus.PAID]

            if len(paid_invs) == len(invoices):
                payment_score += 25
                positive_signals.append("100% on-time settled invoice history")
            elif not overdue_invs:
                payment_score += 15
                positive_signals.append("Zero overdue invoices")
            else:
                overdue_balance = sum(i.amount_due for i in overdue_invs)
                risk_factors.append(f"Overdue outstanding balance: ${overdue_balance:,.2f}")
                payment_score = max(0, 10 - len(overdue_invs) * 5)
        else:
            payment_score = 15  # Neutral baseline if not yet invoiced

        payment_score = min(25, max(0, payment_score))

        # 4. Task SLA Adherence Score (0 - 20)
        task_sla_score = 0
        task_query = select(Task).where(
            Task.customer_id == customer_id,
            Task.organization_id == organization_id,
        )
        task_res = await self.session.execute(task_query)
        tasks = task_res.scalars().all()

        if tasks:
            overdue_tasks = [t for t in tasks if t.is_overdue and t.status != TaskStatus.COMPLETED]
            completed_tasks = [t for t in tasks if t.status == TaskStatus.COMPLETED]

            if not overdue_tasks:
                task_sla_score += 20
                positive_signals.append("All scheduled follow-ups and SLAs on track")
            else:
                risk_factors.append(f"{len(overdue_tasks)} overdue follow-up task(s)")
                task_sla_score = max(0, 15 - len(overdue_tasks) * 5)

            if len(completed_tasks) > 0:
                positive_signals.append(f"{len(completed_tasks)} action items executed successfully")
        else:
            task_sla_score = 15  # Neutral baseline

        task_sla_score = min(20, max(0, task_sla_score))

        # Overall Score Calculation
        overall = engagement_score + pipeline_score + payment_score + task_sla_score
        overall = min(100, max(0, overall))

        if overall >= 80:
            health_status = HealthStatus.EXCELLENT
        elif overall >= 60:
            health_status = HealthStatus.HEALTHY
        elif overall >= 40:
            health_status = HealthStatus.AT_RISK
        else:
            health_status = HealthStatus.CRITICAL

        # Update customer table with health score & churn risk
        customer.health_score = overall
        customer.churn_risk_score = 100 - overall
        await self.session.flush()

        return CustomerHealthBreakdown(
            overall_score=overall,
            health_status=health_status,
            engagement_score=engagement_score,
            pipeline_score=pipeline_score,
            payment_score=payment_score,
            task_sla_score=task_sla_score,
            positive_signals=positive_signals,
            risk_factors=risk_factors,
        )

    async def get_customer_journey(
        self,
        customer_id: str,
        organization_id: str,
        event_types: Optional[List[JourneyEventType]] = None,
        limit: int = 100,
    ) -> CustomerJourneyResponse:
        """Consolidates cross-module touchpoint history into a unified chronological event stream."""
        customer = await self.customer_repo.get_by_id_scoped(customer_id, organization_id)
        if not customer:
            raise EntityNotFoundException("Customer", customer_id)

        health = await self.compute_customer_health(customer_id, organization_id)
        events: List[JourneyEvent] = []

        # 1. Activities
        act_query = select(Activity).where(
            Activity.customer_id == customer_id,
            Activity.organization_id == organization_id,
        )
        act_res = await self.session.execute(act_query)
        for a in act_res.scalars().all():
            events.append(
                JourneyEvent(
                    id=f"act-{a.id}",
                    event_type=JourneyEventType.ACTIVITY,
                    title=a.title,
                    description=a.description,
                    timestamp=a.created_at,
                    icon="Activity",
                    badge_color="brand",
                    metadata={"activity_type": a.activity_type.value},
                )
            )

        # 2. Opportunities
        opp_query = select(Opportunity).options(selectinload(Opportunity.stage)).where(
            Opportunity.customer_id == customer_id,
            Opportunity.organization_id == organization_id,
        )
        opp_res = await self.session.execute(opp_query)
        for o in opp_res.scalars().all():
            events.append(
                JourneyEvent(
                    id=f"opp-{o.id}",
                    event_type=JourneyEventType.OPPORTUNITY_STAGE,
                    title=f"Deal: {o.title} (${o.amount:,.2f})",
                    description=f"Status: {o.status.value} | Stage: {o.stage.name if o.stage else 'N/A'}",
                    timestamp=o.updated_at or o.created_at,
                    icon="TrendingUp",
                    badge_color="purple" if o.status == OpportunityStatus.WON else "blue",
                    metadata={"amount": o.amount, "status": o.status.value},
                )
            )

        # 3. Quotes
        q_query = select(Quote).where(
            Quote.customer_id == customer_id,
            Quote.organization_id == organization_id,
        )
        q_res = await self.session.execute(q_query)
        for q in q_res.scalars().all():
            events.append(
                JourneyEvent(
                    id=f"q-{q.id}",
                    event_type=JourneyEventType.QUOTE_LIFECYCLE,
                    title=f"Quote {q.quote_number} - {q.title}",
                    description=f"Total: ${q.total_amount:,.2f} | Status: {q.status.value}",
                    timestamp=q.updated_at or q.created_at,
                    icon="FileText",
                    badge_color="emerald" if q.status == QuoteStatus.ACCEPTED else "cyan",
                    metadata={"quote_number": q.quote_number, "total_amount": q.total_amount, "status": q.status.value},
                )
            )

        # 4. Invoices
        inv_query = select(Invoice).where(
            Invoice.customer_id == customer_id,
            Invoice.organization_id == organization_id,
        )
        inv_res = await self.session.execute(inv_query)
        for i in inv_res.scalars().all():
            events.append(
                JourneyEvent(
                    id=f"inv-{i.id}",
                    event_type=JourneyEventType.INVOICE_BILLING,
                    title=f"Invoice {i.invoice_number}",
                    description=f"Total: ${i.total_amount:,.2f} | Paid: ${i.amount_paid:,.2f} | Due: ${i.amount_due:,.2f}",
                    timestamp=i.updated_at or i.issue_date,
                    icon="Receipt",
                    badge_color="emerald" if i.status == InvoiceStatus.PAID else "amber",
                    metadata={"invoice_number": i.invoice_number, "amount_due": i.amount_due, "status": i.status.value},
                )
            )

        # 5. Tasks
        task_query = select(Task).where(
            Task.customer_id == customer_id,
            Task.organization_id == organization_id,
        )
        task_res = await self.session.execute(task_query)
        for t in task_res.scalars().all():
            events.append(
                JourneyEvent(
                    id=f"task-{t.id}",
                    event_type=JourneyEventType.TASK_COMPLETED,
                    title=f"Task: {t.title}",
                    description=t.description or f"Priority: {t.priority.value} | Status: {t.status.value}",
                    timestamp=t.completed_at or t.updated_at or t.created_at,
                    icon="CheckSquare",
                    badge_color="emerald" if t.status == TaskStatus.COMPLETED else "blue",
                    metadata={"task_type": t.task_type.value, "status": t.status.value},
                )
            )

        # 6. Communications
        msg_query = select(CommunicationMessage).where(
            CommunicationMessage.customer_id == customer_id,
            CommunicationMessage.organization_id == organization_id,
        )
        msg_res = await self.session.execute(msg_query)
        for m in msg_res.scalars().all():
            events.append(
                JourneyEvent(
                    id=f"msg-{m.id}",
                    event_type=JourneyEventType.COMMUNICATION,
                    title=f"Sent {m.channel.value}: {m.subject or m.recipient}",
                    description=m.body,
                    timestamp=m.sent_at or m.created_at,
                    icon="MessageSquare",
                    badge_color="cyan",
                    metadata={"channel": m.channel.value, "recipient": m.recipient},
                )
            )

        # Filter by requested event types
        if event_types:
            events = [e for e in events if e.event_type in event_types]

        # Sort chronologically descending
        events.sort(key=lambda x: x.timestamp, reverse=True)
        milestones = [e for e in events if e.event_type in (JourneyEventType.OPPORTUNITY_STAGE, JourneyEventType.QUOTE_LIFECYCLE, JourneyEventType.INVOICE_BILLING)]

        return CustomerJourneyResponse(
            customer_id=customer.id,
            customer_name=customer.name,
            health=health,
            events=events[:limit],
            total_events=len(events),
            milestones_count=len(milestones),
        )

    async def get_overview_stats(self, organization_id: str) -> JourneyOverviewStats:
        """Reports tenant-wide health score metrics and account risk classifications."""
        cust_query = select(Customer).where(Customer.organization_id == organization_id)
        cust_res = await self.session.execute(cust_query)
        customers = cust_res.scalars().all()

        total = len(customers)
        if total == 0:
            return JourneyOverviewStats(
                total_tracked_customers=0,
                average_health_score=100.0,
                excellent_count=0,
                healthy_count=0,
                at_risk_count=0,
                critical_count=0,
                recent_events_count=0,
            )

        avg_health = sum(c.health_score for c in customers) / total
        excellent = sum(1 for c in customers if c.health_score >= 80)
        healthy = sum(1 for c in customers if 60 <= c.health_score < 80)
        at_risk = sum(1 for c in customers if 40 <= c.health_score < 60)
        critical = sum(1 for c in customers if c.health_score < 40)

        act_count_query = select(func.count(Activity.id)).where(Activity.organization_id == organization_id)
        act_count_res = await self.session.execute(act_count_query)
        recent_events = act_count_res.scalar_one() or 0

        return JourneyOverviewStats(
            total_tracked_customers=total,
            average_health_score=round(avg_health, 1),
            excellent_count=excellent,
            healthy_count=healthy,
            at_risk_count=at_risk,
            critical_count=critical,
            recent_events_count=recent_events,
        )
