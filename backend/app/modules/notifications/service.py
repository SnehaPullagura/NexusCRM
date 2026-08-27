from datetime import datetime, timezone
from typing import List, Optional, Sequence
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.exceptions import EntityNotFoundException
from app.core.logging import logger
from app.modules.invoices.models import Invoice, InvoiceStatus
from app.modules.notifications.models import Notification, NotificationType
from app.modules.notifications.repository import NotificationRepository
from app.modules.notifications.schemas import NotificationCreate, NotificationStats
from app.modules.tasks.models import Task, TaskStatus


class NotificationService:
    """Service handling multi-tenant in-app notification center and SLA alerts."""

    def __init__(self, session: AsyncSession):
        self.session = session
        self.repo = NotificationRepository(session)

    async def create_notification(
        self,
        payload: NotificationCreate,
        organization_id: str,
    ) -> Notification:
        notif = Notification(
            organization_id=organization_id,
            user_id=payload.user_id,
            title=payload.title,
            message=payload.message,
            notification_type=payload.notification_type,
            entity_type=payload.entity_type,
            entity_id=payload.entity_id,
            is_read=False,
        )
        created = await self.repo.create(notif)
        logger.info(f"Notification created: {created.id} ({payload.notification_type}) for user {payload.user_id}")
        return created

    async def list_notifications(
        self,
        user_id: str,
        organization_id: str,
        is_read: Optional[bool] = None,
        limit: int = 50,
    ) -> Sequence[Notification]:
        return await self.repo.list_for_user(
            user_id=user_id,
            organization_id=organization_id,
            is_read=is_read,
            limit=limit,
        )

    async def get_stats(self, user_id: str, organization_id: str) -> NotificationStats:
        unread = await self.repo.get_unread_count(user_id, organization_id)
        all_notifs = await self.repo.list_for_user(user_id, organization_id, limit=500)
        return NotificationStats(unread_count=unread, total_count=len(all_notifs))

    async def mark_as_read(
        self,
        notification_id: str,
        user_id: str,
        organization_id: str,
    ) -> Notification:
        notif = await self.repo.mark_as_read(notification_id, user_id, organization_id)
        if not notif:
            raise EntityNotFoundException("Notification", notification_id)
        return notif

    async def mark_all_as_read(self, user_id: str, organization_id: str) -> int:
        return await self.repo.mark_all_as_read(user_id, organization_id)

    async def generate_sla_alerts(self, organization_id: str, user_id: str) -> int:
        """Automated SLA alert engine scanning for overdue tasks and overdue accounts receivable."""
        alerts_generated = 0
        now = datetime.now(timezone.utc)

        # 1. Check for Overdue Tasks
        task_query = select(Task).where(
            Task.organization_id == organization_id,
            Task.status != TaskStatus.COMPLETED,
            Task.due_date < now,
        )
        task_res = await self.session.execute(task_query)
        overdue_tasks = task_res.scalars().all()

        for t in overdue_tasks:
            # Check if alert already created
            existing_query = select(Notification).where(
                Notification.organization_id == organization_id,
                Notification.user_id == user_id,
                Notification.entity_type == "task",
                Notification.entity_id == t.id,
                Notification.notification_type == NotificationType.SLA_WARNING,
            )
            existing_res = await self.session.execute(existing_query)
            if not existing_res.scalars().first():
                target_user = t.assigned_to_id or user_id
                await self.create_notification(
                    NotificationCreate(
                        user_id=target_user,
                        title=f"Task SLA Breach: {t.title}",
                        message=f"Task is overdue since {t.due_date.strftime('%Y-%m-%d')}. Immediate follow-up required.",
                        notification_type=NotificationType.SLA_WARNING,
                        entity_type="task",
                        entity_id=t.id,
                    ),
                    organization_id=organization_id,
                )
                alerts_generated += 1

        # 2. Check for Overdue Invoices
        inv_query = select(Invoice).where(
            Invoice.organization_id == organization_id,
            Invoice.status != InvoiceStatus.PAID,
            Invoice.due_date < now,
        )
        inv_res = await self.session.execute(inv_query)
        overdue_invoices = inv_res.scalars().all()

        for i in overdue_invoices:
            existing_inv_query = select(Notification).where(
                Notification.organization_id == organization_id,
                Notification.user_id == user_id,
                Notification.entity_type == "invoice",
                Notification.entity_id == i.id,
                Notification.notification_type == NotificationType.SLA_WARNING,
            )
            existing_inv_res = await self.session.execute(existing_inv_query)
            if not existing_inv_res.scalars().first():
                await self.create_notification(
                    NotificationCreate(
                        user_id=user_id,
                        title=f"Overdue Invoice: {i.invoice_number}",
                        message=f"Outstanding balance of ${i.amount_due:,.2f} is overdue since {i.due_date.strftime('%Y-%m-%d')}.",
                        notification_type=NotificationType.SLA_WARNING,
                        entity_type="invoice",
                        entity_id=i.id,
                    ),
                    organization_id=organization_id,
                )
                alerts_generated += 1

        return alerts_generated
