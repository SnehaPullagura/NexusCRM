from dataclasses import dataclass
from datetime import datetime, timezone
from typing import List, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.exceptions import EntityNotFoundException
from app.core.logging import logger
from app.modules.activities.models import Activity, ActivityType
from app.modules.activities.repository import ActivityRepository
from app.modules.activities.schemas import (
    ActivityCreateRequest,
    ActivityDetailResponse,
    ActivityResponse,
)
from app.shared.events import DomainEvent, EventDispatcher
from app.shared.schemas import PaginatedResponse, PaginationParams


@dataclass
class ActivityLoggedEvent(DomainEvent):
    activity_id: str = ""
    activity_type: str = ""
    organization_id: str = ""
    customer_id: Optional[str] = None
    performed_by_id: str = ""


class ActivityService:
    """Service managing unified polymorphic activity stream."""

    def __init__(self, session: AsyncSession):
        self.session = session
        self.repo = ActivityRepository(session)

    async def log_activity(
        self,
        request: ActivityCreateRequest,
        organization_id: str,
        user_id: str,
    ) -> ActivityResponse:
        """Logs a new customer activity touchpoint."""
        activity = Activity(
            organization_id=organization_id,
            activity_type=request.activity_type,
            title=request.title.strip(),
            description=request.description,
            duration_minutes=request.duration_minutes or 0,
            performed_at=request.performed_at or datetime.now(timezone.utc),
            performed_by_id=user_id,
            customer_id=request.customer_id,
            contact_id=request.contact_id,
            opportunity_id=request.opportunity_id,
            metadata_json=request.metadata_json,
        )
        created = await self.repo.create(activity)
        logger.info(f"Activity logged: {created.activity_type} - {created.title} in org {organization_id}")

        EventDispatcher.dispatch_background(
            ActivityLoggedEvent(
                activity_id=created.id,
                activity_type=created.activity_type.value,
                organization_id=organization_id,
                customer_id=created.customer_id,
                performed_by_id=user_id,
            )
        )
        return ActivityResponse.model_validate(created)

    async def get_activity(self, activity_id: str, organization_id: str) -> ActivityDetailResponse:
        activity = await self.repo.get_by_id_scoped(activity_id, organization_id)
        if not activity:
            raise EntityNotFoundException("Activity", activity_id)

        return ActivityDetailResponse(
            id=activity.id,
            organization_id=activity.organization_id,
            activity_type=activity.activity_type,
            title=activity.title,
            description=activity.description,
            duration_minutes=activity.duration_minutes,
            performed_at=activity.performed_at,
            performed_by_id=activity.performed_by_id,
            customer_id=activity.customer_id,
            contact_id=activity.contact_id,
            opportunity_id=activity.opportunity_id,
            metadata_json=activity.metadata_json,
            created_at=activity.created_at,
            performed_by=activity.performed_by,
            customer_name=activity.customer.name if activity.customer else None,
            contact_name=activity.contact.full_name if activity.contact else None,
        )

    async def list_activities(
        self,
        params: PaginationParams,
        organization_id: str,
        activity_type: Optional[ActivityType] = None,
        customer_id: Optional[str] = None,
        contact_id: Optional[str] = None,
        performed_by_id: Optional[str] = None,
    ) -> PaginatedResponse[ActivityResponse]:
        items, total = await self.repo.list_activities_filtered(
            params=params,
            organization_id=organization_id,
            activity_type=activity_type,
            customer_id=customer_id,
            contact_id=contact_id,
            performed_by_id=performed_by_id,
        )
        data = [ActivityResponse.model_validate(a) for a in items]
        return PaginatedResponse.create(
            items=data,
            total=total,
            params=params,
        )

    async def get_customer_timeline(
        self,
        customer_id: str,
        organization_id: str,
        limit: int = 50,
    ) -> List[ActivityResponse]:
        """Returns chronological list of activities for customer 360 timeline."""
        activities = await self.repo.get_customer_timeline(customer_id, organization_id, limit)
        return [ActivityResponse.model_validate(a) for a in activities]
