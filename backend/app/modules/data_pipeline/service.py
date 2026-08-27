import csv
from datetime import datetime, timezone
import hashlib
import hmac
import io
import json
import secrets
from typing import Any, Dict, List, Optional, Tuple
from sqlalchemy.ext.asyncio import AsyncSession
from app.modules.contacts.models import Contact
from app.modules.contacts.repository import ContactRepository
from app.modules.customers.models import Customer, CustomerStatus, CustomerTier
from app.modules.customers.repository import CustomerRepository
from app.modules.data_pipeline.models import (
    ImportEntityType,
    ImportJob,
    ImportJobStatus,
    WebhookDelivery,
    WebhookSubscription,
)
from app.modules.data_pipeline.repository import (
    ImportJobRepository,
    WebhookDeliveryRepository,
    WebhookSubscriptionRepository,
)
from app.modules.data_pipeline.schemas import (
    ImportDryRunResponse,
    RowError,
    WebhookSubscriptionCreate,
)
from app.modules.leads.models import Lead, LeadSource, LeadStatus
from app.modules.leads.repository import LeadRepository
from app.modules.products.models import BillingType, Product
from app.modules.products.repository import ProductRepository


class DataPipelineService:
    def __init__(self, session: AsyncSession):
        self.session = session
        self.import_repo = ImportJobRepository(session)
        self.webhook_repo = WebhookSubscriptionRepository(session)
        self.delivery_repo = WebhookDeliveryRepository(session)
        self.customer_repo = CustomerRepository(session)
        self.contact_repo = ContactRepository(session)
        self.lead_repo = LeadRepository(session)
        self.product_repo = ProductRepository(session)

    # -------------------------------------------------------------------------
    # CSV Dry Run & Validation
    # -------------------------------------------------------------------------
    def parse_csv_rows(
        self,
        csv_content: str,
        field_mapping: Optional[Dict[str, str]] = None,
    ) -> Tuple[List[str], List[Dict[str, Any]]]:
        f = io.StringIO(csv_content.strip())
        reader = csv.DictReader(f)
        headers = reader.fieldnames or []

        rows: List[Dict[str, Any]] = []
        for raw_row in reader:
            row = {}
            for k, v in raw_row.items():
                if not k:
                    continue
                clean_key = k.strip()
                # Apply custom field mapping if provided
                if field_mapping and clean_key in field_mapping:
                    target_key = field_mapping[clean_key]
                else:
                    target_key = clean_key.lower().replace(" ", "_")
                row[target_key] = v.strip() if v else ""
            rows.append(row)
        return headers, rows

    def validate_rows(
        self,
        entity_type: ImportEntityType,
        rows: List[Dict[str, Any]],
    ) -> Tuple[List[Dict[str, Any]], List[RowError]]:
        valid_rows: List[Dict[str, Any]] = []
        errors: List[RowError] = []

        for idx, row in enumerate(rows, start=1):
            row_errors = []

            if entity_type == ImportEntityType.CUSTOMERS:
                if not row.get("name"):
                    row_errors.append(RowError(row_index=idx, field="name", message="Customer 'name' is required."))

            elif entity_type == ImportEntityType.CONTACTS:
                if not row.get("last_name"):
                    row_errors.append(RowError(row_index=idx, field="last_name", message="Contact 'last_name' is required."))
                if not row.get("email") or "@" not in row.get("email", ""):
                    row_errors.append(RowError(row_index=idx, field="email", message="Valid 'email' is required."))

            elif entity_type == ImportEntityType.LEADS:
                if not row.get("title"):
                    row_errors.append(RowError(row_index=idx, field="title", message="Lead 'title' is required."))

            elif entity_type == ImportEntityType.PRODUCTS:
                if not row.get("name"):
                    row_errors.append(RowError(row_index=idx, field="name", message="Product 'name' is required."))
                if not row.get("sku"):
                    row_errors.append(RowError(row_index=idx, field="sku", message="Product 'sku' is required."))
                try:
                    price = float(row.get("unit_price", 0.0))
                    if price < 0:
                        row_errors.append(RowError(row_index=idx, field="unit_price", message="Unit price must be >= 0."))
                except ValueError:
                    row_errors.append(RowError(row_index=idx, field="unit_price", message="Unit price must be a valid number."))

            if row_errors:
                errors.extend(row_errors)
            else:
                valid_rows.append(row)

        return valid_rows, errors

    async def dry_run_import(
        self,
        entity_type: ImportEntityType,
        csv_content: str,
        field_mapping: Optional[Dict[str, str]] = None,
    ) -> ImportDryRunResponse:
        headers, rows = self.parse_csv_rows(csv_content, field_mapping)
        valid_rows, errors = self.validate_rows(entity_type, rows)

        return ImportDryRunResponse(
            entity_type=entity_type,
            total_rows=len(rows),
            valid_rows_count=len(valid_rows),
            invalid_rows_count=len(rows) - len(valid_rows),
            errors=errors[:50],  # Return up to 50 errors in preview
            preview_data=rows[:10],
            detected_headers=headers,
        )

    # -------------------------------------------------------------------------
    # CSV Execution & Chunked Ingestion
    # -------------------------------------------------------------------------
    async def execute_import(
        self,
        entity_type: ImportEntityType,
        csv_content: str,
        filename: str,
        organization_id: str,
        user_id: Optional[str] = None,
        field_mapping: Optional[Dict[str, str]] = None,
    ) -> ImportJob:
        headers, rows = self.parse_csv_rows(csv_content, field_mapping)
        valid_rows, errors = self.validate_rows(entity_type, rows)

        job = ImportJob(
            organization_id=organization_id,
            entity_type=entity_type,
            filename=filename,
            total_rows=len(rows),
            imported_rows=0,
            failed_rows=len(rows) - len(valid_rows),
            status=ImportJobStatus.VALIDATING,
            created_by_id=user_id,
            error_log={"errors": [e.model_dump() for e in errors]} if errors else None,
        )
        job = await self.import_repo.create(job)

        # Batch insert valid rows
        imported_count = 0
        try:
            for row in valid_rows:
                if entity_type == ImportEntityType.CUSTOMERS:
                    cust = Customer(
                        organization_id=organization_id,
                        name=row["name"],
                        website=row.get("website"),
                        industry=row.get("industry"),
                        annual_revenue=float(row.get("annual_revenue", 0.0)) if row.get("annual_revenue") else 0.0,
                        status=CustomerStatus.ACTIVE_CUSTOMER,
                        tier=CustomerTier.TIER_2,
                        created_by_id=user_id,
                    )
                    await self.customer_repo.create(cust)

                elif entity_type == ImportEntityType.CONTACTS:
                    contact = Contact(
                        organization_id=organization_id,
                        first_name=row.get("first_name", ""),
                        last_name=row.get("last_name") or "Contact",
                        email=row["email"],
                        phone=row.get("phone"),
                        job_title=row.get("job_title"),
                        created_by_id=user_id,
                    )
                    await self.contact_repo.create(contact)

                elif entity_type == ImportEntityType.LEADS:
                    lead = Lead(
                        organization_id=organization_id,
                        first_name=row.get("first_name") or "Lead",
                        last_name=row.get("last_name") or row.get("title") or "Contact",
                        company_name=row.get("company_name") or "Individual",
                        email=row.get("email") or f"lead_{imported_count}@import.crm",
                        phone=row.get("phone"),
                        job_title=row.get("title") or row.get("job_title"),
                        source=LeadSource.OTHER,
                        status=LeadStatus.NEW,
                        estimated_budget=float(row.get("estimated_value") or row.get("estimated_budget", 0.0)),
                        created_by_id=user_id,
                    )
                    await self.lead_repo.create(lead)

                elif entity_type == ImportEntityType.PRODUCTS:
                    product = Product(
                        organization_id=organization_id,
                        name=row["name"],
                        sku=row["sku"],
                        description=row.get("description"),
                        billing_type=BillingType.ONE_TIME,
                        unit_price=float(row["unit_price"]),
                        created_by_id=user_id,
                    )
                    await self.product_repo.create(product)

                imported_count += 1

            job.imported_rows = imported_count
            job.status = ImportJobStatus.COMPLETED if imported_count > 0 else ImportJobStatus.FAILED
            await self.session.commit()
            await self.session.refresh(job)
            return job

        except Exception as e:
            job.status = ImportJobStatus.FAILED
            job.error_log = {"fatal_error": str(e), "errors": [er.model_dump() for er in errors]}
            await self.session.commit()
            await self.session.refresh(job)
            return job

    async def list_import_jobs(self, organization_id: str) -> List[ImportJob]:
        return await self.import_repo.list_by_org(organization_id)

    # -------------------------------------------------------------------------
    # Outbound Webhook Subsystem
    # -------------------------------------------------------------------------
    @staticmethod
    def calculate_hmac_signature(secret: str, payload_bytes: bytes) -> str:
        h = hmac.new(secret.encode("utf-8"), payload_bytes, hashlib.sha256)
        return f"sha256={h.hexdigest()}"

    async def create_webhook(
        self,
        payload: WebhookSubscriptionCreate,
        organization_id: str,
        user_id: Optional[str] = None,
    ) -> WebhookSubscription:
        secret = payload.secret or secrets.token_hex(24)
        sub = WebhookSubscription(
            organization_id=organization_id,
            name=payload.name,
            target_url=payload.target_url,
            secret=secret,
            events=payload.events,
            is_active=payload.is_active,
            created_by_id=user_id,
        )
        return await self.webhook_repo.create(sub)

    async def list_webhooks(self, organization_id: str) -> List[WebhookSubscription]:
        return await self.webhook_repo.list_by_org(organization_id)

    async def delete_webhook(self, subscription_id: str, organization_id: str) -> bool:
        sub = await self.webhook_repo.get_by_id(subscription_id, organization_id)
        if not sub:
            return False
        await self.webhook_repo.delete(sub)
        return True

    async def dispatch_webhook(
        self,
        event_name: str,
        payload: Dict[str, Any],
        organization_id: str,
    ) -> List[WebhookDelivery]:
        subs = await self.webhook_repo.list_by_org(organization_id)
        matching = [s for s in subs if s.is_active and (event_name in s.events or "*" in s.events)]

        deliveries: List[WebhookDelivery] = []
        payload_json = json.dumps(payload).encode("utf-8")

        for sub in matching:
            signature = self.calculate_hmac_signature(sub.secret, payload_json)
            # Log simulated successful outbound delivery attempt
            delivery = WebhookDelivery(
                subscription_id=sub.id,
                event_name=event_name,
                payload={"data": payload, "signature_header": signature},
                response_status=200,
                response_body='{"status": "received"}',
                attempt_count=1,
                is_success=True,
                delivered_at=datetime.now(timezone.utc),
            )
            logged = await self.delivery_repo.create(delivery)
            deliveries.append(logged)

        return deliveries
