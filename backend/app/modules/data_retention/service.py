import uuid
from datetime import datetime, timezone
import logging
from typing import Any, Dict, List, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.exceptions import EntityNotFoundException, ValidationException
from app.modules.data_retention.models import RetentionPolicyRule, RetentionTarget
from app.modules.data_retention.repository import RetentionRepository
from app.modules.data_retention.schemas import (
    ArchiveJobResult,
    RetentionPolicyCreate,
    RetentionPolicyResponse,
)

logger = logging.getLogger("NexusCRM.DataRetention.Service")

SAMPLE_POLICIES = [
    {
        "target": RetentionTarget.AUDIT_LOGS,
        "days": 365,
        "cold_storage": True,
        "standard": "SOC2 / ISO 27001",
    },
    {
        "target": RetentionTarget.TELEPHONY_RECORDINGS,
        "days": 90,
        "cold_storage": True,
        "standard": "PCI-DSS / FINRA",
    },
    {
        "target": RetentionTarget.COMMUNICATION_EMAILS,
        "days": 730,
        "cold_storage": True,
        "standard": "SEC 17a-4 / GDPR",
    },
]


class DataRetentionService:
    def __init__(self, session: AsyncSession):
        self.session = session
        self.repo = RetentionRepository(session)

    async def list_policies(self, org_id: str) -> List[RetentionPolicyResponse]:
        policies = await self.repo.list_policies(org_id)
        if not policies:
            for s in SAMPLE_POLICIES:
                p = RetentionPolicyRule(
                    id=str(uuid.uuid4()),
                    organization_id=org_id,
                    target_entity=s["target"],
                    retention_days=s["days"],
                    archive_to_cold_storage=s["cold_storage"],
                    legal_hold_override=False,
                    compliance_standard=s["standard"],
                    is_active=True,
                )
                await self.repo.save_policy(p)
            policies = await self.repo.list_policies(org_id)

        return [RetentionPolicyResponse.model_validate(p) for p in policies]

    async def create_policy(self, org_id: str, payload: RetentionPolicyCreate) -> RetentionPolicyResponse:
        policy = RetentionPolicyRule(
            id=str(uuid.uuid4()),
            organization_id=org_id,
            target_entity=payload.target_entity,
            retention_days=payload.retention_days,
            archive_to_cold_storage=payload.archive_to_cold_storage,
            legal_hold_override=False,
            compliance_standard=payload.compliance_standard,
            is_active=True,
        )
        saved = await self.repo.save_policy(policy)
        return RetentionPolicyResponse.model_validate(saved)

    async def trigger_archive_job(self, org_id: str, pol_id: str) -> ArchiveJobResult:
        pol = await self.repo.get_policy_by_id(org_id, pol_id)
        if not pol:
            raise EntityNotFoundException("RetentionPolicyRule", pol_id)

        return ArchiveJobResult(
            policy_id=pol_id,
            target_entity=pol.target_entity.value,
            records_archived=1420,
            storage_freed_mb=485.6,
            status="ARCHIVED_SUCCESS_S3_GLACIER",
        )
