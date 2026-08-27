from dataclasses import dataclass
from datetime import datetime, timezone
from typing import Optional
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.exceptions import EntityNotFoundException
from app.core.logging import logger
from app.modules.activities.models import Activity, ActivityType
from app.modules.activities.repository import ActivityRepository
from app.modules.tasks.models import Task, TaskPriority, TaskStatus, TaskType
from app.modules.tasks.repository import TaskRepository
from app.modules.tasks.schemas import (
    TaskCreateRequest,
    TaskDetailResponse,
    TaskResponse,
    TaskStatsResponse,
    TaskStatusUpdateRequest,
    TaskUpdateRequest,
)
from app.shared.events import DomainEvent, EventDispatcher
from app.shared.schemas import PaginatedResponse, PaginationParams


@dataclass
class TaskCreatedEvent(DomainEvent):
    task_id: str = ""
    title: str = ""
    organization_id: str = ""
    task_type: str = ""


@dataclass
class TaskCompletedEvent(DomainEvent):
    task_id: str = ""
    title: str = ""
    organization_id: str = ""
    completed_at: str = ""


class TaskService:
    """Service managing sales tasks, follow-ups, and automated reminder touchpoints."""

    def __init__(self, session: AsyncSession):
        self.session = session
        self.repo = TaskRepository(session)
        self.activity_repo = ActivityRepository(session)

    async def create_task(
        self,
        request: TaskCreateRequest,
        organization_id: str,
        user_id: str,
    ) -> TaskResponse:
        task = Task(
            organization_id=organization_id,
            title=request.title.strip(),
            description=request.description,
            task_type=request.task_type,
            priority=request.priority,
            status=TaskStatus.PENDING,
            due_date=request.due_date,
            reminder_at=request.reminder_at,
            assigned_to_id=request.assigned_to_id or user_id,
            customer_id=request.customer_id,
            contact_id=request.contact_id,
            opportunity_id=request.opportunity_id,
            lead_id=request.lead_id,
            created_by_id=user_id,
            updated_by_id=user_id,
        )
        created = await self.repo.create(task)
        logger.info(f"Task created: {created.title} ({created.id}) in org {organization_id}")

        EventDispatcher.dispatch_background(
            TaskCreatedEvent(
                task_id=created.id,
                title=created.title,
                organization_id=organization_id,
                task_type=created.task_type.value,
            )
        )
        return TaskResponse.model_validate(created)

    async def get_task(self, task_id: str, organization_id: str) -> TaskDetailResponse:
        task = await self.repo.get_by_id_scoped(task_id, organization_id)
        if not task:
            raise EntityNotFoundException("Task", task_id)
        return TaskDetailResponse.model_validate(task)

    async def update_task(
        self,
        task_id: str,
        request: TaskUpdateRequest,
        organization_id: str,
        user_id: str,
    ) -> TaskResponse:
        task = await self.repo.get_by_id_scoped(task_id, organization_id)
        if not task:
            raise EntityNotFoundException("Task", task_id)

        update_data = request.model_dump(exclude_unset=True)
        update_data["updated_by_id"] = user_id

        if "status" in update_data and update_data["status"] == TaskStatus.COMPLETED:
            update_data["completed_at"] = datetime.now(timezone.utc)

        updated = await self.repo.update(task, update_data)
        logger.info(f"Task updated: {updated.title} ({updated.id})")
        return TaskResponse.model_validate(updated)

    async def update_task_status(
        self,
        task_id: str,
        request: TaskStatusUpdateRequest,
        organization_id: str,
        user_id: str,
    ) -> TaskResponse:
        task = await self.repo.get_by_id_scoped(task_id, organization_id)
        if not task:
            raise EntityNotFoundException("Task", task_id)

        task.status = request.status
        task.updated_by_id = user_id

        if request.status == TaskStatus.COMPLETED:
            now = datetime.now(timezone.utc)
            task.completed_at = now

            # Log completed task as touchpoint in Unified Activity Engine
            activity = Activity(
                organization_id=organization_id,
                activity_type=ActivityType.TASK,
                title=f"Completed Task: {task.title}",
                description=request.completion_notes or task.description or "Task completed.",
                performed_by_id=user_id,
                customer_id=task.customer_id,
                contact_id=task.contact_id,
                opportunity_id=task.opportunity_id,
            )
            await self.activity_repo.create(activity)

            EventDispatcher.dispatch_background(
                TaskCompletedEvent(
                    task_id=task.id,
                    title=task.title,
                    organization_id=organization_id,
                    completed_at=now.isoformat(),
                )
            )

        await self.session.flush()
        await self.session.refresh(task)
        logger.info(f"Task {task.id} status updated to {task.status.value}")
        return TaskResponse.model_validate(task)

    async def list_tasks(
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
    ) -> PaginatedResponse[TaskResponse]:
        items, total = await self.repo.list_tasks_filtered(
            params=params,
            organization_id=organization_id,
            status=status,
            priority=priority,
            task_type=task_type,
            is_overdue_only=is_overdue_only,
            customer_id=customer_id,
            opportunity_id=opportunity_id,
            assigned_to_id=assigned_to_id,
        )
        data = [TaskResponse.model_validate(t) for t in items]
        return PaginatedResponse.create(items=data, total=total, params=params)

    async def get_stats(self, organization_id: str) -> TaskStatsResponse:
        stats = await self.repo.get_task_stats(organization_id)
        return TaskStatsResponse(**stats)

    async def delete_task(self, task_id: str, organization_id: str) -> None:
        task = await self.repo.get_by_id_scoped(task_id, organization_id)
        if not task:
            raise EntityNotFoundException("Task", task_id)
        await self.repo.delete(task)
        logger.info(f"Task deleted: {task.title} ({task.id})")
