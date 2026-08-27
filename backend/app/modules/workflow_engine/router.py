from typing import List, Optional
from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.ext.asyncio import AsyncSession
from app.api.dependencies import get_current_organization_id, get_db_session, require_permission
from app.modules.workflow_engine.schemas import (
    TriggerWorkflowRequest,
    WorkflowDefinitionCreate,
    WorkflowDefinitionResponse,
    WorkflowDefinitionUpdate,
    WorkflowExecutionResponse,
    WorkflowTemplateItem,
)
from app.modules.workflow_engine.service import WorkflowService
from app.shared.schemas import APIResponse

router = APIRouter(prefix="/workflows", tags=["Visual Workflow Orchestrator & Rule Automation Engine"])


def get_workflow_service(session: AsyncSession = Depends(get_db_session)) -> WorkflowService:
    return WorkflowService(session)


@router.get(
    "/templates",
    response_model=APIResponse[List[WorkflowTemplateItem]],
    summary="List pre-built workflow templates",
    dependencies=[Depends(require_permission("organization:read"))],
)
async def get_templates(
    service: WorkflowService = Depends(get_workflow_service),
):
    templates = await service.get_templates()
    return APIResponse.ok(data=templates)


@router.get(
    "",
    response_model=APIResponse[List[WorkflowDefinitionResponse]],
    summary="List all workflow automation rules for tenant",
    dependencies=[Depends(require_permission("organization:read"))],
)
async def list_workflows(
    org_id: str = Depends(get_current_organization_id),
    service: WorkflowService = Depends(get_workflow_service),
):
    workflows = await service.list_workflows(org_id)
    return APIResponse.ok(data=workflows)


@router.post(
    "",
    response_model=APIResponse[WorkflowDefinitionResponse],
    status_code=status.HTTP_201_CREATED,
    summary="Create a new visual workflow automation",
    dependencies=[Depends(require_permission("organization:admin"))],
)
async def create_workflow(
    payload: WorkflowDefinitionCreate,
    org_id: str = Depends(get_current_organization_id),
    service: WorkflowService = Depends(get_workflow_service),
):
    wf = await service.create_workflow(org_id, payload)
    return APIResponse.created(data=wf)


@router.get(
    "/{workflow_id}",
    response_model=APIResponse[WorkflowDefinitionResponse],
    summary="Get single workflow definition with canvas DAG nodes",
    dependencies=[Depends(require_permission("organization:read"))],
)
async def get_workflow(
    workflow_id: str,
    org_id: str = Depends(get_current_organization_id),
    service: WorkflowService = Depends(get_workflow_service),
):
    wf = await service.get_workflow(org_id, workflow_id)
    return APIResponse.ok(data=wf)


@router.put(
    "/{workflow_id}",
    response_model=APIResponse[WorkflowDefinitionResponse],
    summary="Update workflow canvas nodes, edges, or trigger configuration",
    dependencies=[Depends(require_permission("organization:admin"))],
)
async def update_workflow(
    workflow_id: str,
    payload: WorkflowDefinitionUpdate,
    org_id: str = Depends(get_current_organization_id),
    service: WorkflowService = Depends(get_workflow_service),
):
    wf = await service.update_workflow(org_id, workflow_id, payload)
    return APIResponse.ok(data=wf)


@router.delete(
    "/{workflow_id}",
    response_model=APIResponse[dict],
    summary="Delete a workflow automation rule",
    dependencies=[Depends(require_permission("organization:admin"))],
)
async def delete_workflow(
    workflow_id: str,
    org_id: str = Depends(get_current_organization_id),
    service: WorkflowService = Depends(get_workflow_service),
):
    await service.delete_workflow(org_id, workflow_id)
    return APIResponse.ok(data={"deleted": True, "workflow_id": workflow_id})


@router.post(
    "/{workflow_id}/execute",
    response_model=APIResponse[WorkflowExecutionResponse],
    summary="Manually trigger or dry-run workflow execution",
    dependencies=[Depends(require_permission("organization:admin"))],
)
async def execute_workflow(
    workflow_id: str,
    payload: TriggerWorkflowRequest,
    org_id: str = Depends(get_current_organization_id),
    service: WorkflowService = Depends(get_workflow_service),
):
    res = await service.execute_workflow(org_id, workflow_id, payload)
    return APIResponse.ok(data=res)


@router.get(
    "/executions/logs",
    response_model=APIResponse[List[WorkflowExecutionResponse]],
    summary="List workflow execution history and node step logs",
    dependencies=[Depends(require_permission("organization:read"))],
)
async def list_executions(
    workflow_id: Optional[str] = Query(default=None),
    limit: int = Query(default=50, ge=1, le=200),
    org_id: str = Depends(get_current_organization_id),
    service: WorkflowService = Depends(get_workflow_service),
):
    logs = await service.list_executions(org_id, workflow_id=workflow_id, limit=limit)
    return APIResponse.ok(data=logs)
