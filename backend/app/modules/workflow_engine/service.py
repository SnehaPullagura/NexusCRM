import uuid
from datetime import datetime, timezone
import logging
from typing import Any, Dict, List, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.exceptions import EntityNotFoundException, ValidationException
from app.modules.workflow_engine.engine import WorkflowExecutionEngine
from app.modules.workflow_engine.models import (
    WorkflowDefinition,
    WorkflowExecution,
    WorkflowStatus,
    WorkflowTriggerType,
)
from app.modules.workflow_engine.repository import WorkflowRepository
from app.modules.workflow_engine.schemas import (
    TriggerWorkflowRequest,
    WorkflowDefinitionCreate,
    WorkflowDefinitionResponse,
    WorkflowDefinitionUpdate,
    WorkflowExecutionResponse,
    WorkflowTemplateItem,
)

logger = logging.getLogger("NexusCRM.Workflow.Service")

BUILTIN_TEMPLATES: List[Dict[str, Any]] = [
    {
        "id": "tpl_high_value_lead_alert",
        "title": "High-Value Lead Instant Slack Alert & SDR Task",
        "description": "Triggers when a new lead with budget >= $50,000 is created. Immediately posts to #sales-pipeline and assigns a 2-hour SLA task.",
        "category": "Lead Nurturing",
        "trigger_type": WorkflowTriggerType.ENTITY_CREATED,
        "icon": "Zap",
        "nodes": [
            {"id": "node_1", "type": "trigger", "data": {"node_type": "TRIGGER", "label": "New Inbound Lead Created", "config": {"entity_type": "LEAD"}}},
            {"id": "node_2", "type": "condition", "data": {"node_type": "CONDITION", "label": "Estimated Budget >= $50k", "config": {"rules": [{"field": "estimated_value", "operator": "GREATER_THAN_OR_EQUAL", "value": 50000}]}}},
            {"id": "node_3", "type": "action", "data": {"node_type": "ACTION", "label": "Dispatch Slack Alert (#sales-war-room)", "config": {"action_type": "SLACK_ALERT", "channel": "#sales-war-room", "message": "High-value lead inbound!"}}},
            {"id": "node_4", "type": "action", "data": {"node_type": "ACTION", "label": "Generate 2-Hour SLA Call Task", "config": {"action_type": "CREATE_TASK", "title": "Urgent Lead Outreach - 2h SLA", "priority": "URGENT", "due_in_days": 0}}},
        ],
        "edges": [
            {"id": "e1-2", "source": "node_1", "target": "node_2"},
            {"id": "e2-3", "source": "node_2", "target": "node_3", "label": "true"},
            {"id": "e3-4", "source": "node_3", "target": "node_4"},
        ],
    },
    {
        "id": "tpl_deal_stage_legal_review",
        "title": "Opportunity Contract Auto-Creation on Stage Move",
        "description": "When an opportunity moves to 'Contract Review', auto-generate master agreement and notify legal.",
        "category": "Sales Operations",
        "trigger_type": WorkflowTriggerType.STAGE_CHANGED,
        "icon": "FileText",
        "nodes": [
            {"id": "node_1", "type": "trigger", "data": {"node_type": "TRIGGER", "label": "Opportunity Moves to Contract Stage", "config": {"to_stage": "Contract Review"}}},
            {"id": "node_2", "type": "action", "data": {"node_type": "ACTION", "label": "Email Legal Counsel", "config": {"action_type": "SEND_EMAIL", "to": "legal@nexus.io", "subject": "New Enterprise Contract Review Required"}}},
        ],
        "edges": [{"id": "e1-2", "source": "node_1", "target": "node_2"}],
    },
    {
        "id": "tpl_customer_health_drop_alert",
        "title": "Customer Churn Risk Remediation Playbook",
        "description": "Triggers when AI health score drops below 40. Creates immediate executive outreach task and sends alert.",
        "category": "Customer Success",
        "trigger_type": WorkflowTriggerType.HEALTH_SCORE_DROPPED,
        "icon": "AlertTriangle",
        "nodes": [
            {"id": "node_1", "type": "trigger", "data": {"node_type": "TRIGGER", "label": "Health Score < 40", "config": {"critical_score": 40}}},
            {"id": "node_2", "type": "action", "data": {"node_type": "ACTION", "label": "Create VP Customer Success Review Task", "config": {"action_type": "CREATE_TASK", "title": "Account Churn Risk Intervention", "priority": "URGENT"}}},
        ],
        "edges": [{"id": "e1-2", "source": "node_1", "target": "node_2"}],
    },
]


class WorkflowService:
    def __init__(self, session: AsyncSession):
        self.session = session
        self.repo = WorkflowRepository(session)

    async def get_templates(self) -> List[WorkflowTemplateItem]:
        return [WorkflowTemplateItem(**t) for t in BUILTIN_TEMPLATES]

    async def list_workflows(self, org_id: str) -> List[WorkflowDefinitionResponse]:
        workflows = await self.repo.list_workflows(org_id)
        if not workflows:
            # Auto-seed templates for the organization
            for t in BUILTIN_TEMPLATES:
                wf = WorkflowDefinition(
                    id=str(uuid.uuid4()),
                    organization_id=org_id,
                    name=t["title"],
                    description=t["description"],
                    status=WorkflowStatus.ACTIVE,
                    trigger_type=t["trigger_type"],
                    trigger_config={},
                    nodes=t["nodes"],
                    edges=t["edges"],
                )
                await self.repo.save_workflow(wf)
            workflows = await self.repo.list_workflows(org_id)

        return [WorkflowDefinitionResponse.model_validate(w) for w in workflows]

    async def create_workflow(self, org_id: str, payload: WorkflowDefinitionCreate) -> WorkflowDefinitionResponse:
        workflow = WorkflowDefinition(
            id=str(uuid.uuid4()),
            organization_id=org_id,
            name=payload.name,
            description=payload.description,
            status=payload.status,
            trigger_type=payload.trigger_type,
            trigger_config=payload.trigger_config,
            nodes=payload.nodes,
            edges=payload.edges,
        )
        saved = await self.repo.save_workflow(workflow)
        return WorkflowDefinitionResponse.model_validate(saved)

    async def get_workflow(self, org_id: str, workflow_id: str) -> WorkflowDefinitionResponse:
        wf = await self.repo.get_by_id(org_id, workflow_id)
        if not wf:
            raise EntityNotFoundException("WorkflowDefinition", workflow_id)
        return WorkflowDefinitionResponse.model_validate(wf)

    async def update_workflow(self, org_id: str, workflow_id: str, payload: WorkflowDefinitionUpdate) -> WorkflowDefinitionResponse:
        wf = await self.repo.get_by_id(org_id, workflow_id)
        if not wf:
            raise EntityNotFoundException("WorkflowDefinition", workflow_id)

        update_dict = payload.model_dump(exclude_unset=True)
        for k, v in update_dict.items():
            setattr(wf, k, v)
        wf.version += 1
        saved = await self.repo.save_workflow(wf)
        return WorkflowDefinitionResponse.model_validate(saved)

    async def delete_workflow(self, org_id: str, workflow_id: str) -> None:
        wf = await self.repo.get_by_id(org_id, workflow_id)
        if not wf:
            raise EntityNotFoundException("WorkflowDefinition", workflow_id)
        await self.repo.delete_workflow(wf)

    async def execute_workflow(self, org_id: str, workflow_id: str, payload: TriggerWorkflowRequest) -> WorkflowExecutionResponse:
        wf = await self.repo.get_by_id(org_id, workflow_id)
        if not wf:
            raise EntityNotFoundException("WorkflowDefinition", workflow_id)

        engine = WorkflowExecutionEngine(wf)
        execution = await engine.execute(payload.event_type, payload.payload, dry_run=payload.dry_run)

        if not payload.dry_run:
            wf.execution_count += 1
            wf.last_executed_at = datetime.now(timezone.utc)
            await self.repo.save_workflow(wf)
            saved_exec = await self.repo.save_execution(execution)
            return WorkflowExecutionResponse.model_validate(saved_exec)

        return WorkflowExecutionResponse.model_validate(execution)

    async def list_executions(self, org_id: str, workflow_id: Optional[str] = None, limit: int = 50) -> List[WorkflowExecutionResponse]:
        executions = await self.repo.list_executions(org_id, workflow_id=workflow_id, limit=limit)
        return [WorkflowExecutionResponse.model_validate(e) for e in executions]
