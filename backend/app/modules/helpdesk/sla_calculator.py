from datetime import datetime, timedelta, timezone
from typing import Tuple
from app.modules.helpdesk.models import SLAStatus, TicketPriority


class SLACalculator:
    """
    Calculates SLA deadlines based on ticket priority and tier policies.
    """

    # Priority to (First Response Target Hours, Resolution Target Hours)
    SLA_POLICY_HOURS = {
        TicketPriority.CRITICAL: (1, 4),
        TicketPriority.URGENT: (2, 8),
        TicketPriority.HIGH: (4, 24),
        TicketPriority.MEDIUM: (8, 48),
        TicketPriority.LOW: (24, 72),
    }

    @classmethod
    def calculate_due_dates(cls, priority: TicketPriority, created_at: datetime) -> Tuple[datetime, datetime]:
        hours_resp, hours_res = cls.SLA_POLICY_HOURS.get(priority, (8, 48))
        first_resp_due = created_at + timedelta(hours=hours_resp)
        res_due = created_at + timedelta(hours=hours_res)
        return first_resp_due, res_due

    @classmethod
    def evaluate_sla_status(
        cls,
        resolution_due_at: datetime,
        resolved_at: datetime = None,
    ) -> SLAStatus:
        now = datetime.now(timezone.utc)
        target = resolved_at if resolved_at else now

        if target > resolution_due_at:
            return SLAStatus.BREACHED

        # If within 2 hours of deadline and not resolved yet
        if not resolved_at and (resolution_due_at - now).total_seconds() < 7200:
            return SLAStatus.NEARING_BREACH

        return SLAStatus.WITHIN_SLA
