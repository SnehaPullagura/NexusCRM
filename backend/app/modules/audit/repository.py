from typing import Any, Dict, List, Optional
from sqlalchemy import desc, func, select
from sqlalchemy.ext.asyncio import AsyncSession
from app.modules.audit.models import AuditActionType, AuditLog


class AuditLogRepository:
    def __init__(self, session: AsyncSession):
        self.session = session

    async def create(self, log: AuditLog) -> AuditLog:
        self.session.add(log)
        await self.session.commit()
        await self.session.refresh(log)
        return log

    async def list_logs(
        self,
        organization_id: str,
        action: Optional[AuditActionType] = None,
        entity_type: Optional[str] = None,
        entity_id: Optional[str] = None,
        user_id: Optional[str] = None,
        limit: int = 50,
        offset: int = 0,
    ) -> tuple[List[AuditLog], int]:
        query = select(AuditLog).where(AuditLog.organization_id == organization_id)
        count_query = select(func.count(AuditLog.id)).where(AuditLog.organization_id == organization_id)

        if action:
            query = query.where(AuditLog.action == action)
            count_query = count_query.where(AuditLog.action == action)
        if entity_type:
            query = query.where(AuditLog.entity_type == entity_type)
            count_query = count_query.where(AuditLog.entity_type == entity_type)
        if entity_id:
            query = query.where(AuditLog.entity_id == entity_id)
            count_query = count_query.where(AuditLog.entity_id == entity_id)
        if user_id:
            query = query.where(AuditLog.user_id == user_id)
            count_query = count_query.where(AuditLog.user_id == user_id)

        query = query.order_by(desc(AuditLog.created_at)).limit(limit).offset(offset)

        res = await self.session.execute(query)
        logs = list(res.scalars().all())

        c_res = await self.session.execute(count_query)
        total = c_res.scalar_one()

        return logs, total

    async def get_entity_history(
        self,
        organization_id: str,
        entity_type: str,
        entity_id: str,
    ) -> List[AuditLog]:
        query = (
            select(AuditLog)
            .where(
                AuditLog.organization_id == organization_id,
                AuditLog.entity_type == entity_type,
                AuditLog.entity_id == entity_id,
            )
            .order_by(desc(AuditLog.created_at))
        )
        res = await self.session.execute(query)
        return list(res.scalars().all())
