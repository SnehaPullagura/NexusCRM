from typing import List, Optional
from sqlalchemy import desc, select
from sqlalchemy.ext.asyncio import AsyncSession
from app.modules.governance.models import ComplianceScanResult, ComplianceStandard, DataRetentionPolicy


class GovernanceRepository:
    def __init__(self, session: AsyncSession):
        self.session = session

    async def list_policies(self, org_id: str) -> List[DataRetentionPolicy]:
        stmt = select(DataRetentionPolicy).where(DataRetentionPolicy.organization_id == org_id)
        res = await self.session.execute(stmt)
        return list(res.scalars().all())

    async def save_policy(self, policy: DataRetentionPolicy) -> DataRetentionPolicy:
        self.session.add(policy)
        await self.session.commit()
        await self.session.refresh(policy)
        return policy

    async def delete_policy(self, policy: DataRetentionPolicy) -> None:
        await self.session.delete(policy)
        await self.session.commit()

    async def get_policy_by_id(self, org_id: str, policy_id: str) -> Optional[DataRetentionPolicy]:
        stmt = select(DataRetentionPolicy).where(
            DataRetentionPolicy.organization_id == org_id,
            DataRetentionPolicy.id == policy_id,
        )
        res = await self.session.execute(stmt)
        return res.scalar_one_or_none()

    async def save_scan_result(self, scan: ComplianceScanResult) -> ComplianceScanResult:
        self.session.add(scan)
        await self.session.commit()
        await self.session.refresh(scan)
        return scan

    async def list_recent_scans(self, org_id: str, limit: int = 10) -> List[ComplianceScanResult]:
        stmt = select(ComplianceScanResult).where(ComplianceScanResult.organization_id == org_id).order_by(desc(ComplianceScanResult.scanned_at)).limit(limit)
        res = await self.session.execute(stmt)
        return list(res.scalars().all())
