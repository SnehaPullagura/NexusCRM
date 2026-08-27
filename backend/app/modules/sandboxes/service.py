import uuid
from datetime import datetime, timezone
import logging
from typing import Any, Dict, List, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.exceptions import EntityNotFoundException, ValidationException
from app.modules.sandboxes.models import SandboxStatus, SandboxType, TenantSandbox
from app.modules.sandboxes.repository import SandboxRepository
from app.modules.sandboxes.schemas import (
    SandboxCreate,
    SandboxResponse,
    SyntheticSeedResult,
)

logger = logging.getLogger("NexusCRM.Sandboxes.Service")

SAMPLE_SANDBOXES = [
    {
        "name": "Developer Testing Sandbox (UAT-01)",
        "description": "Isolated development environment for testing custom CPQ pricing and workflow triggers.",
        "sandbox_type": SandboxType.DEVELOPER,
        "subdomain_slug": "uat-01",
        "data_record_count": 250,
    },
    {
        "name": "Staging Pre-Production Cluster",
        "description": "Full schema replication with sanitized, masked PII customer records.",
        "sandbox_type": SandboxType.STAGING,
        "subdomain_slug": "staging-preview",
        "data_record_count": 1200,
    },
]


class SandboxService:
    def __init__(self, session: AsyncSession):
        self.session = session
        self.repo = SandboxRepository(session)

    async def list_sandboxes(self, org_id: str) -> List[SandboxResponse]:
        boxes = await self.repo.list_sandboxes(org_id)
        if not boxes:
            for s in SAMPLE_SANDBOXES:
                box = TenantSandbox(
                    id=str(uuid.uuid4()),
                    organization_id=org_id,
                    name=s["name"],
                    description=s["description"],
                    sandbox_type=s["sandbox_type"],
                    status=SandboxStatus.READY,
                    subdomain_slug=s["subdomain_slug"],
                    data_record_count=s["data_record_count"],
                    created_by="user_admin_01",
                )
                await self.repo.save_sandbox(box)
            boxes = await self.repo.list_sandboxes(org_id)

        return [SandboxResponse.model_validate(b) for b in boxes]

    async def create_sandbox(self, org_id: str, user_id: str, payload: SandboxCreate) -> SandboxResponse:
        box = TenantSandbox(
            id=str(uuid.uuid4()),
            organization_id=org_id,
            name=payload.name,
            description=payload.description,
            sandbox_type=payload.sandbox_type,
            status=SandboxStatus.READY,
            subdomain_slug=payload.subdomain_slug,
            data_record_count=100,
            created_by=user_id,
        )
        saved = await self.repo.save_sandbox(box)
        return SandboxResponse.model_validate(saved)

    async def seed_synthetic_data(self, org_id: str, box_id: str) -> SyntheticSeedResult:
        box = await self.repo.get_sandbox_by_id(org_id, box_id)
        if not box:
            raise EntityNotFoundException("TenantSandbox", box_id)

        box.data_record_count += 350
        box.last_refreshed_at = datetime.now(timezone.utc)
        await self.repo.save_sandbox(box)

        return SyntheticSeedResult(
            sandbox_id=box_id,
            customers_created=50,
            opportunities_created=120,
            contacts_created=100,
            quotes_created=80,
            total_records=350,
            status="SUCCESS_SEEDED",
        )

    async def delete_sandbox(self, org_id: str, box_id: str) -> None:
        box = await self.repo.get_sandbox_by_id(org_id, box_id)
        if not box:
            raise EntityNotFoundException("TenantSandbox", box_id)
        await self.repo.delete_sandbox(box)
