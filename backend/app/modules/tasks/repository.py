from datetime import datetime, timezone
from typing import Optional, Sequence, Tuple
from sqlalchemy import case, func, or_, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload
from app.modules.tasks.models import Task, TaskPriority, TaskStatus, TaskType
from app.shared.pagination import paginate_query
from app.shared.repository import BaseRepository
from app.shared.schemas import PaginationParams, SortOrder


class TaskRepository(BaseRepository[Task]):
    def __init__(self, session: AsyncSession):
        super().__init__(Task, session)

    async def list_tasks_filtered(
        self,
        params: PaginationParams,
        organization_id: str,
        status: Optional[TaskStatus] = None,
        priority: Optional[TaskPriority] = None,
        task_type: Optional[TaskType] = None,
        is_overdue_only: bool = False,
        customer_id: Optional[str] = None,
        opportunity_id: Optional[str] = None,
        assigned_to_id: Optional[str] = None,
    ) -> Tuple[Sequence[Task], int]:
        """Queries tasks with multi-tenant scoping and filters."""
        query = select(Task).options(
            selectinload(Task.customer),
            selectinload(Task.contact),
            selectinload(Task.opportunity),
            selectinload(Task.assigned_to),
        )
        query = self._apply_tenant_filter(query, organization_id)

        now = datetime.now(timezone.utc)

        if status:
            query = query.where(Task.status == status)
        if priority:
            query = query.where(Task.priority == priority)
        if task_type:
            query = query.where(Task.task_type == task_type)
        if is_overdue_only:
            query = query.where(
                Task.due_date < now,
                Task.status.in_([TaskStatus.PENDING, TaskStatus.IN_PROGRESS]),
            )
        if customer_id:
            query = query.where(Task.customer_id == customer_id)
        if opportunity_id:
            query = query.where(Task.opportunity_id == opportunity_id)
        if assigned_to_id:
            query = query.where(Task.assigned_to_id == assigned_to_id)

        if params.search:
            s = f"%{params.search.strip()}%"
            query = query.where(
                or_(
                    Task.title.ilike(s),
                    Task.description.ilike(s),
                )
            )

        if params.sort_by and hasattr(Task, params.sort_by):
            col = getattr(Task, params.sort_by)
            if params.sort_order == SortOrder.DESC:
                query = query.order_by(col.desc())
            else:
                query = query.order_by(col.asc())
        else:
            query = query.order_by(Task.due_date.asc().nullslast(), Task.created_at.desc())

        return await paginate_query(self.session, query, params)

    async def get_task_stats(self, organization_id: str) -> dict:
        """Aggregates task statistics."""
        now = datetime.now(timezone.utc)
        query = (
            select(
                func.count(Task.id).label("total"),
                func.sum(
                    case(
                        (Task.status.in_([TaskStatus.PENDING, TaskStatus.IN_PROGRESS]), 1),
                        else_=0,
                    )
                ).label("pending"),
                func.sum(
                    case(
                        (
                            (Task.due_date < now) & Task.status.in_([TaskStatus.PENDING, TaskStatus.IN_PROGRESS]),
                            1,
                        ),
                        else_=0,
                    )
                ).label("overdue"),
                func.sum(case((Task.status == TaskStatus.COMPLETED, 1), else_=0)).label("completed"),
                func.sum(
                    case(
                        (Task.priority.in_([TaskPriority.HIGH, TaskPriority.URGENT]), 1),
                        else_=0,
                    )
                ).label("high_prio"),
            )
            .where(Task.organization_id == organization_id)
        )
        res = await self.session.execute(query)
        row = res.one()

        return {
            "total_tasks": row.total or 0,
            "pending_tasks": int(row.pending or 0),
            "overdue_tasks": int(row.overdue or 0),
            "completed_tasks": int(row.completed or 0),
            "high_priority_tasks": int(row.high_prio or 0),
        }
