from typing import List, Optional
from sqlalchemy import desc, select
from sqlalchemy.ext.asyncio import AsyncSession
from app.modules.workflow_engine.models import WorkflowDefinition, WorkflowExecution


class WorkflowRepository:
    def __init__(self, session: AsyncSession):
        self.session = session

    async def get_by_id(self, org_id: str, workflow_id: str) -> Optional[WorkflowDefinition]:
        stmt = select(WorkflowDefinition).where(
            WorkflowDefinition.organization_id == org_id,
            WorkflowDefinition.id == workflow_id,
        )
        res = await self.session.execute(stmt)
        return res.scalar_one_or_none()

    async def list_workflows(self, org_id: str) -> List[WorkflowDefinition]:
        stmt = select(WorkflowDefinition).where(
            WorkflowDefinition.organization_id == org_id
        ).order_by(desc(WorkflowDefinition.updated_at))
        res = await self.session.execute(stmt)
        return list(res.scalars().all())

    async def save_workflow(self, workflow: WorkflowDefinition) -> WorkflowDefinition:
        self.session.add(workflow)
        await self.session.commit()
        await self.session.refresh(workflow)
        return workflow

    async def delete_workflow(self, workflow: WorkflowDefinition) -> None:
        await self.session.delete(workflow)
        await self.session.commit()

    async def save_execution(self, execution: WorkflowExecution) -> WorkflowExecution:
        self.session.add(execution)
        await self.session.commit()
        await self.session.refresh(execution)
        return execution

    async def list_executions(self, org_id: str, workflow_id: Optional[str] = None, limit: int = 50) -> List[WorkflowExecution]:
        stmt = select(WorkflowExecution).where(
            WorkflowExecution.organization_id == org_id
        )
        if workflow_id:
            stmt = stmt.where(WorkflowExecution.workflow_id == workflow_id)
        stmt = stmt.order_by(desc(WorkflowExecution.created_at)).limit(limit)
        res = await self.session.execute(stmt)
        return list(res.scalars().all())
