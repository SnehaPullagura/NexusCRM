from typing import List, Optional
from sqlalchemy import desc, select
from sqlalchemy.ext.asyncio import AsyncSession
from app.modules.integrations.models import IntegrationConfig, IntegrationProvider, IntegrationSyncLog


class IntegrationRepository:
    def __init__(self, session: AsyncSession):
        self.session = session

    async def get_config_by_id(self, org_id: str, config_id: str) -> Optional[IntegrationConfig]:
        stmt = select(IntegrationConfig).where(
            IntegrationConfig.organization_id == org_id,
            IntegrationConfig.id == config_id,
        )
        res = await self.session.execute(stmt)
        return res.scalar_one_or_none()

    async def get_config_by_provider(self, org_id: str, provider: IntegrationProvider) -> Optional[IntegrationConfig]:
        stmt = select(IntegrationConfig).where(
            IntegrationConfig.organization_id == org_id,
            IntegrationConfig.provider == provider,
        )
        res = await self.session.execute(stmt)
        return res.scalar_one_or_none()

    async def list_configs(self, org_id: str) -> List[IntegrationConfig]:
        stmt = select(IntegrationConfig).where(
            IntegrationConfig.organization_id == org_id
        ).order_by(IntegrationConfig.name)
        res = await self.session.execute(stmt)
        return list(res.scalars().all())

    async def save_config(self, config: IntegrationConfig) -> IntegrationConfig:
        self.session.add(config)
        await self.session.commit()
        await self.session.refresh(config)
        return config

    async def delete_config(self, config: IntegrationConfig) -> None:
        await self.session.delete(config)
        await self.session.commit()

    async def record_sync_log(self, log: IntegrationSyncLog) -> IntegrationSyncLog:
        self.session.add(log)
        await self.session.commit()
        await self.session.refresh(log)
        return log

    async def list_sync_logs(self, org_id: str, config_id: Optional[str] = None, limit: int = 50) -> List[IntegrationSyncLog]:
        stmt = select(IntegrationSyncLog).where(
            IntegrationSyncLog.organization_id == org_id
        )
        if config_id:
            stmt = stmt.where(IntegrationSyncLog.config_id == config_id)
        stmt = stmt.order_by(desc(IntegrationSyncLog.created_at)).limit(limit)
        res = await self.session.execute(stmt)
        return list(res.scalars().all())
