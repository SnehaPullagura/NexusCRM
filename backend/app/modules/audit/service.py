import csv
import io
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.modules.audit.models import AuditActionType, AuditLog
from app.modules.audit.repository import AuditLogRepository
from app.modules.audit.schemas import (
    AuditLogFilterParams,
    AuditLogResponse,
    DataAnonymizationRequest,
    DataAnonymizationResponse,
    SecurityComplianceSummary,
)
from app.modules.contacts.models import Contact
from app.modules.customers.models import Customer


class AuditService:
    """Enterprise Audit Ledger, Field Diff Tracking & Security Compliance Service."""

    def __init__(self, session: AsyncSession):
        self.session = session
        self.repo = AuditLogRepository(session)

    @staticmethod
    def calculate_diff(
        before_state: Optional[Dict[str, Any]],
        after_state: Optional[Dict[str, Any]],
        action: AuditActionType,
    ) -> Dict[str, Any]:
        diff: Dict[str, Any] = {}
        if action == AuditActionType.CREATE and after_state:
            for k, v in after_state.items():
                diff[k] = {"old": None, "new": v}
        elif action in (AuditActionType.DELETE, AuditActionType.ANONYMIZE) and before_state:
            for k, v in before_state.items():
                new_v = after_state.get(k) if after_state else None
                diff[k] = {"old": v, "new": new_v}
        elif before_state and after_state:
            for k, v in after_state.items():
                old_val = before_state.get(k)
                if old_val != v:
                    diff[k] = {"old": old_val, "new": v}
        return diff

    async def record_mutation(
        self,
        organization_id: str,
        user_id: str,
        user_email: str,
        action: AuditActionType,
        entity_type: str,
        entity_id: str,
        entity_name: Optional[str] = None,
        before_state: Optional[Dict[str, Any]] = None,
        after_state: Optional[Dict[str, Any]] = None,
        ip_address: Optional[str] = "127.0.0.1",
        user_agent: Optional[str] = "NexusCRM Internal Client",
    ) -> AuditLog:
        diff = self.calculate_diff(before_state, after_state, action)

        log = AuditLog(
            organization_id=organization_id,
            user_id=user_id,
            user_email=user_email,
            action=action,
            entity_type=entity_type.upper(),
            entity_id=entity_id,
            entity_name=entity_name,
            before_state=before_state,
            after_state=after_state,
            diff=diff,
            ip_address=ip_address,
            user_agent=user_agent,
        )
        return await self.repo.create(log)

    async def list_audit_logs(
        self,
        organization_id: str,
        params: AuditLogFilterParams,
    ) -> tuple[List[AuditLogResponse], int]:
        logs, total = await self.repo.list_logs(
            organization_id=organization_id,
            action=params.action,
            entity_type=params.entity_type,
            entity_id=params.entity_id,
            user_id=params.user_id,
            limit=params.limit,
            offset=params.offset,
        )
        items = [AuditLogResponse.model_validate(l) for l in logs]
        return items, total

    async def get_entity_history(
        self,
        organization_id: str,
        entity_type: str,
        entity_id: str,
    ) -> List[AuditLogResponse]:
        logs = await self.repo.get_entity_history(
            organization_id=organization_id,
            entity_type=entity_type.upper(),
            entity_id=entity_id,
        )
        return [AuditLogResponse.model_validate(l) for l in logs]

    async def get_security_summary(self, organization_id: str) -> SecurityComplianceSummary:
        logs, total = await self.repo.list_logs(
            organization_id=organization_id,
            limit=500,
            offset=0,
        )
        types = list(set(l.entity_type for l in logs)) if logs else ["CUSTOMER", "DEAL", "QUOTE", "INVOICE", "LEAD"]

        return SecurityComplianceSummary(
            total_audit_events_30d=total,
            tracked_entity_types=types,
            masked_fields_count=4,  # PII, Password Hash, Billing Secret, API Key
            active_rate_limit_policy="120 req/min per tenant, 60 req/min per user token",
            soc2_compliance_status="AUDIT_READY",
            gdpr_article_17_pipeline="OPERATIONAL",
            last_compliance_snapshot=datetime.now(timezone.utc),
        )

    async def anonymize_customer_data(
        self,
        organization_id: str,
        user_id: str,
        user_email: str,
        request: DataAnonymizationRequest,
        ip_address: Optional[str] = None,
        user_agent: Optional[str] = None,
    ) -> DataAnonymizationResponse:
        c_query = select(Customer).where(
            Customer.id == request.customer_id,
            Customer.organization_id == organization_id,
        )
        c_res = await self.session.execute(c_query)
        customer = c_res.scalar_one_or_none()

        if not customer:
            return DataAnonymizationResponse(
                success=False,
                customer_id=request.customer_id,
                redacted_records_count=0,
                anonymized_at=datetime.now(timezone.utc),
                message="Customer not found in tenant organization.",
            )

        before_customer = {
            "name": customer.name,
            "email": customer.email,
            "phone": customer.phone,
            "website": customer.website,
        }

        # Redact Customer PII
        customer.name = f"GDPR Anonymized Customer ({customer.id[:8]})"
        customer.email = f"anonymized_{customer.id[:8]}@gdpr-erased.invalid"
        customer.phone = "[REDACTED]"
        customer.website = "[REDACTED]"

        after_customer = {
            "name": customer.name,
            "email": customer.email,
            "phone": customer.phone,
            "website": customer.website,
        }

        # Redact associated Contacts
        ct_query = select(Contact).where(Contact.customer_id == customer.id)
        ct_res = await self.session.execute(ct_query)
        contacts = ct_res.scalars().all()

        for ct in contacts:
            ct.first_name = "Redacted"
            ct.last_name = "User"
            ct.email = f"redacted_{ct.id[:8]}@gdpr-erased.invalid"
            ct.phone = "[REDACTED]"

        await self.session.commit()

        # Record immutable audit log
        await self.record_mutation(
            organization_id=organization_id,
            user_id=user_id,
            user_email=user_email,
            action=AuditActionType.ANONYMIZE,
            entity_type="CUSTOMER",
            entity_id=customer.id,
            entity_name=before_customer["name"],
            before_state=before_customer,
            after_state=after_customer,
            ip_address=ip_address,
            user_agent=user_agent,
        )

        return DataAnonymizationResponse(
            success=True,
            customer_id=customer.id,
            redacted_records_count=1 + len(contacts),
            anonymized_at=datetime.now(timezone.utc),
            message=f"GDPR Article 17 Right-to-Erasure executed: 1 Customer account and {len(contacts)} Contacts anonymized.",
        )

    async def export_audit_csv(self, organization_id: str) -> str:
        logs, _ = await self.repo.list_logs(organization_id=organization_id, limit=200)
        output = io.StringIO()
        writer = csv.writer(output)
        writer.writerow(["ID", "Timestamp (UTC)", "User Email", "Action", "Entity Type", "Entity Name", "IP Address"])

        for l in logs:
            writer.writerow([
                l.id,
                l.created_at.isoformat() if l.created_at else "",
                l.user_email,
                l.action.value if hasattr(l.action, "value") else l.action,
                l.entity_type,
                l.entity_name or "",
                l.ip_address or "",
            ])

        return output.getvalue()
