import uuid
from datetime import datetime, timezone
import logging
from typing import Any, Dict, List, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.exceptions import EntityNotFoundException, ValidationException
from app.modules.governance.compliance_scanner import ComplianceScanner
from app.modules.governance.models import (
    ComplianceScanResult,
    ComplianceStandard,
    DataRetentionPolicy,
    ScanStatus,
)
from app.modules.governance.repository import GovernanceRepository
from app.modules.governance.schemas import (
    ComplianceScanResponse,
    DataResidencyConfig,
    RetentionPolicyCreate,
    RetentionPolicyResponse,
)

logger = logging.getLogger("NexusCRM.Governance.Service")

SAMPLE_RETENTION_POLICIES = [
    {"entity_name": "AuditLogEntries", "retention_period_days": 2555, "action_on_expiry": "ARCHIVE_IMMUTABLE"},
    {"entity_name": "InboundLeadsUnqualified", "retention_period_days": 180, "action_on_expiry": "HARD_DELETE"},
    {"entity_name": "CustomerInteractionRecordings", "retention_period_days": 365, "action_on_expiry": "ANONYMIZE"},
]


class GovernanceService:
    def __init__(self, session: AsyncSession):
        self.session = session
        self.repo = GovernanceRepository(session)

    async def list_policies(self, org_id: str) -> List[RetentionPolicyResponse]:
        policies = await self.repo.list_policies(org_id)
        if not policies:
            for p in SAMPLE_RETENTION_POLICIES:
                pol = DataRetentionPolicy(
                    id=str(uuid.uuid4()),
                    organization_id=org_id,
                    entity_name=p["entity_name"],
                    retention_period_days=p["retention_period_days"],
                    action_on_expiry=p["action_on_expiry"],
                    is_active=True,
                )
                await self.repo.save_policy(pol)
            policies = await self.repo.list_policies(org_id)

        return [RetentionPolicyResponse.model_validate(p) for p in policies]

    async def create_policy(self, org_id: str, payload: RetentionPolicyCreate) -> RetentionPolicyResponse:
        policy = DataRetentionPolicy(
            id=str(uuid.uuid4()),
            organization_id=org_id,
            entity_name=payload.entity_name,
            retention_period_days=payload.retention_period_days,
            action_on_expiry=payload.action_on_expiry,
            is_active=payload.is_active,
        )
        saved = await self.repo.save_policy(policy)
        return RetentionPolicyResponse.model_validate(saved)

    async def delete_policy(self, org_id: str, policy_id: str) -> None:
        p = await self.repo.get_policy_by_id(org_id, policy_id)
        if not p:
            raise EntityNotFoundException("DataRetentionPolicy", policy_id)
        await self.repo.delete_policy(p)

    async def trigger_compliance_scan(self, org_id: str, standard: ComplianceStandard) -> ComplianceScanResponse:
        status, score, passed, failed, findings, remediations = ComplianceScanner.run_scan(standard)

        scan = ComplianceScanResult(
            id=str(uuid.uuid4()),
            organization_id=org_id,
            standard=standard,
            status=status,
            score_percentage=score,
            passed_controls=passed,
            failed_controls=failed,
            findings=findings,
            remediation_steps=remediations,
            scanned_at=datetime.now(timezone.utc),
        )
        saved = await self.repo.save_scan_result(scan)
        return ComplianceScanResponse.model_validate(saved)

    async def list_recent_scans(self, org_id: str) -> List[ComplianceScanResponse]:
        scans = await self.repo.list_recent_scans(org_id)
        if not scans:
            # Seed baseline scan results for all standards
            for std in [ComplianceStandard.SOC2_TYPE2, ComplianceStandard.GDPR_EU, ComplianceStandard.HIPAA_HEALTH]:
                await self.trigger_compliance_scan(org_id, std)
            scans = await self.repo.list_recent_scans(org_id)

        return [ComplianceScanResponse.model_validate(s) for s in scans]

    async def get_residency_config(self) -> DataResidencyConfig:
        return DataResidencyConfig()
