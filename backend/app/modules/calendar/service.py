from datetime import datetime, timedelta, timezone
from typing import List, Optional, Sequence
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload
from app.core.exceptions import ValidationException
from app.modules.activities.models import Activity, ActivityType
from app.modules.activities.repository import ActivityRepository
from app.modules.calendar.schemas import (
    CalendarEvent,
    CalendarEventType,
    ScheduleMeetingPayload,
)
from app.modules.customers.repository import CustomerRepository
from app.modules.invoices.models import Invoice
from app.modules.notifications.models import NotificationType
from app.modules.notifications.schemas import NotificationCreate
from app.modules.notifications.service import NotificationService
from app.modules.quotes.models import Quote
from app.modules.tasks.models import Task


class CalendarService:
    """Service consolidating cross-module events into an interactive calendar feed."""

    def __init__(self, session: AsyncSession):
        self.session = session
        self.activity_repo = ActivityRepository(session)
        self.customer_repo = CustomerRepository(session)
        self.notification_service = NotificationService(session)

    async def get_calendar_events(
        self,
        organization_id: str,
        start_date: datetime,
        end_date: datetime,
    ) -> List[CalendarEvent]:
        events: List[CalendarEvent] = []

        # 1. Scheduled Activities (Meetings, Calls, Demos)
        act_query = (
            select(Activity)
            .options(selectinload(Activity.customer))
            .where(
                Activity.organization_id == organization_id,
                Activity.performed_at >= start_date,
                Activity.performed_at <= end_date,
            )
        )
        act_res = await self.session.execute(act_query)
        for a in act_res.scalars().all():
            dur = a.duration_minutes or 30
            end_t = a.performed_at + timedelta(minutes=dur)
            is_meeting = a.activity_type in (ActivityType.MEETING, ActivityType.NOTE)
            events.append(
                CalendarEvent(
                    id=f"act-{a.id}",
                    title=a.title,
                    description=a.description,
                    event_type=CalendarEventType.MEETING if is_meeting else CalendarEventType.CALL,
                    start_time=a.performed_at,
                    end_time=end_t,
                    is_all_day=False,
                    customer_id=a.customer_id,
                    customer_name=a.customer.name if a.customer else None,
                    entity_id=a.id,
                    entity_type="activity",
                    status=a.activity_type.value,
                    color="brand" if is_meeting else "cyan",
                    metadata={"activity_type": a.activity_type.value, "duration": dur},
                )
            )

        # 2. Tasks Due
        task_query = (
            select(Task)
            .options(selectinload(Task.customer))
            .where(
                Task.organization_id == organization_id,
                Task.due_date.isnot(None),
                Task.due_date >= start_date,
                Task.due_date <= end_date,
            )
        )
        task_res = await self.session.execute(task_query)
        for t in task_res.scalars().all():
            events.append(
                CalendarEvent(
                    id=f"task-{t.id}",
                    title=f"Task: {t.title}",
                    description=t.description,
                    event_type=CalendarEventType.TASK_DUE,
                    start_time=t.due_date,
                    end_time=t.due_date + timedelta(minutes=30),
                    is_all_day=False,
                    customer_id=t.customer_id,
                    customer_name=t.customer.name if t.customer else None,
                    entity_id=t.id,
                    entity_type="task",
                    status=t.status.value,
                    color="emerald" if t.status.value == "COMPLETED" else "amber",
                    metadata={"priority": t.priority.value, "task_type": t.task_type.value},
                )
            )

        # 3. Quotes Expiring
        q_query = (
            select(Quote)
            .options(selectinload(Quote.customer))
            .where(
                Quote.organization_id == organization_id,
                Quote.valid_until.isnot(None),
                Quote.valid_until >= start_date,
                Quote.valid_until <= end_date,
            )
        )
        q_res = await self.session.execute(q_query)
        for q in q_res.scalars().all():
            events.append(
                CalendarEvent(
                    id=f"quote-{q.id}",
                    title=f"Quote Valid Until: {q.quote_number} ({q.title})",
                    description=f"Total: ${q.total_amount:,.2f}",
                    event_type=CalendarEventType.QUOTE_EXPIRY,
                    start_time=q.valid_until,
                    end_time=q.valid_until,
                    is_all_day=True,
                    customer_id=q.customer_id,
                    customer_name=q.customer.name if q.customer else None,
                    entity_id=q.id,
                    entity_type="quote",
                    status=q.status.value,
                    color="purple",
                    metadata={"quote_number": q.quote_number, "total_amount": q.total_amount},
                )
            )

        # 4. Invoices Due
        inv_query = (
            select(Invoice)
            .options(selectinload(Invoice.customer))
            .where(
                Invoice.organization_id == organization_id,
                Invoice.due_date >= start_date,
                Invoice.due_date <= end_date,
            )
        )
        inv_res = await self.session.execute(inv_query)
        for i in inv_res.scalars().all():
            events.append(
                CalendarEvent(
                    id=f"inv-{i.id}",
                    title=f"Invoice Due: {i.invoice_number} (${i.amount_due:,.2f})",
                    description=f"Total: ${i.total_amount:,.2f} | Status: {i.status.value}",
                    event_type=CalendarEventType.INVOICE_DUE,
                    start_time=i.due_date,
                    end_time=i.due_date,
                    is_all_day=True,
                    customer_id=i.customer_id,
                    customer_name=i.customer.name if i.customer else None,
                    entity_id=i.id,
                    entity_type="invoice",
                    status=i.status.value,
                    color="rose" if i.is_overdue else "emerald",
                    metadata={"invoice_number": i.invoice_number, "amount_due": i.amount_due},
                )
            )

        # Sort chronologically
        events.sort(key=lambda x: x.start_time)
        return events

    async def schedule_meeting(
        self,
        payload: ScheduleMeetingPayload,
        organization_id: str,
        user_id: str,
    ) -> Activity:
        """Schedules a new meeting or call activity and creates a calendar notification."""
        desc = payload.description or ""
        if payload.meeting_link:
            desc = f"{desc}\nMeeting Link: {payload.meeting_link}".strip()

        activity = Activity(
            organization_id=organization_id,
            performed_by_id=user_id,
            customer_id=payload.customer_id,
            contact_id=payload.contact_id,
            activity_type=payload.activity_type,
            title=payload.title,
            description=desc,
            duration_minutes=payload.duration_minutes,
            performed_at=payload.start_time,
        )
        created = await self.activity_repo.create(activity)

        # Log confirmation in-app notification
        await self.notification_service.create_notification(
            NotificationCreate(
                user_id=user_id,
                title=f"Scheduled {payload.activity_type.value}: {payload.title}",
                message=f"Meeting booked for {payload.start_time.strftime('%Y-%m-%d %H:%M')}",
                notification_type=NotificationType.SYSTEM_ALERT,
                entity_type="activity",
                entity_id=created.id,
            ),
            organization_id=organization_id,
        )

        return created
