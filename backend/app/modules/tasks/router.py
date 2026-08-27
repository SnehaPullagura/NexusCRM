from typing import Optional
from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.ext.asyncio import AsyncSession
from app.api.dependencies import (
    get_current_organization_id,
    get_current_user,
    get_db_session,
    require_permission,
)
from app.modules.identity.models import User
from app.modules.tasks.models import TaskPriority, TaskStatus, TaskType
from app.modules.tasks.schemas import (
    TaskCreateRequest,
    TaskDetailResponse,
    TaskResponse,
    TaskStatsResponse,
    TaskStatusUpdateRequest,
    TaskUpdateRequest,
)
from app.modules.tasks.service import TaskService
from app.shared.schemas import APIResponse, PaginatedResponse, PaginationParams, SortOrder

router = APIRouter(prefix="/tasks", tags=["Tasks & Follow-Ups"])


def get_task_service(session: AsyncSession = Depends(get_db_session)) -> TaskService:
    return TaskService(session)


@router.post(
    "",
    response_model=APIResponse[TaskResponse],
    status_code=status.HTTP_201_CREATED,
    summary="Create a new task / follow-up reminder",
    dependencies=[Depends(require_permission("task:create"))],
)
async def create_task(
    request_data: TaskCreateRequest,
    current_user: User = Depends(get_current_user),
    org_id: str = Depends(get_current_organization_id),
    service: TaskService = Depends(get_task_service),
):
    task = await service.create_task(request_data, org_id, current_user.id)
    return APIResponse.ok(data=task)


@router.get(
    "",
    response_model=PaginatedResponse[TaskResponse],
    status_code=status.HTTP_200_OK,
    summary="List tasks with status/priority/type/overdue filters and search",
    dependencies=[Depends(require_permission("task:read"))],
)
async def list_tasks(
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
    search: Optional[str] = Query(default=None),
    sort_by: Optional[str] = Query(default="due_date"),
    sort_order: SortOrder = Query(default=SortOrder.ASC),
    status: Optional[TaskStatus] = Query(default=None),
    priority: Optional[TaskPriority] = Query(default=None),
    task_type: Optional[TaskType] = Query(default=None),
    is_overdue_only: bool = Query(default=False),
    customer_id: Optional[str] = Query(default=None),
    opportunity_id: Optional[str] = Query(default=None),
    assigned_to_id: Optional[str] = Query(default=None),
    org_id: str = Depends(get_current_organization_id),
    service: TaskService = Depends(get_task_service),
):
    params = PaginationParams(page=page, page_size=page_size, search=search, sort_by=sort_by, sort_order=sort_order)
    return await service.list_tasks(
        params=params,
        organization_id=org_id,
        status=status,
        priority=priority,
        task_type=task_type,
        is_overdue_only=is_overdue_only,
        customer_id=customer_id,
        opportunity_id=opportunity_id,
        assigned_to_id=assigned_to_id,
    )


@router.get(
    "/stats",
    response_model=APIResponse[TaskStatsResponse],
    status_code=status.HTTP_200_OK,
    summary="Get task aggregate KPIs (pending, overdue, high priority)",
    dependencies=[Depends(require_permission("task:read"))],
)
async def get_task_stats(
    org_id: str = Depends(get_current_organization_id),
    service: TaskService = Depends(get_task_service),
):
    stats = await service.get_stats(org_id)
    return APIResponse.ok(data=stats)


@router.get(
    "/{id}",
    response_model=APIResponse[TaskDetailResponse],
    status_code=status.HTTP_200_OK,
    summary="Get task details",
    dependencies=[Depends(require_permission("task:read"))],
)
async def get_task(
    id: str,
    org_id: str = Depends(get_current_organization_id),
    service: TaskService = Depends(get_task_service),
):
    task = await service.get_task(id, org_id)
    return APIResponse.ok(data=task)


@router.put(
    "/{id}",
    response_model=APIResponse[TaskResponse],
    status_code=status.HTTP_200_OK,
    summary="Update task details",
    dependencies=[Depends(require_permission("task:update"))],
)
async def update_task(
    id: str,
    request_data: TaskUpdateRequest,
    current_user: User = Depends(get_current_user),
    org_id: str = Depends(get_current_organization_id),
    service: TaskService = Depends(get_task_service),
):
    updated = await service.update_task(id, request_data, org_id, current_user.id)
    return APIResponse.ok(data=updated)


@router.patch(
    "/{id}/status",
    response_model=APIResponse[TaskResponse],
    status_code=status.HTTP_200_OK,
    summary="Update task completion status (1-click complete)",
    dependencies=[Depends(require_permission("task:update"))],
)
async def update_task_status(
    id: str,
    request_data: TaskStatusUpdateRequest,
    current_user: User = Depends(get_current_user),
    org_id: str = Depends(get_current_organization_id),
    service: TaskService = Depends(get_task_service),
):
    updated = await service.update_task_status(id, request_data, org_id, current_user.id)
    return APIResponse.ok(data=updated)


@router.delete(
    "/{id}",
    response_model=APIResponse[dict],
    status_code=status.HTTP_200_OK,
    summary="Delete task",
    dependencies=[Depends(require_permission("task:delete"))],
)
async def delete_task(
    id: str,
    org_id: str = Depends(get_current_organization_id),
    service: TaskService = Depends(get_task_service),
):
    await service.delete_task(id, org_id)
    return APIResponse.ok(data={"message": "Task deleted successfully."})
