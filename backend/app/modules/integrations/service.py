import time
import uuid
from datetime import datetime, timezone
import logging
from typing import Any, Dict, List, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.exceptions import EntityNotFoundException, ValidationException
from app.modules.integrations.connectors.base import BaseConnector
from app.modules.integrations.connectors.hubspot import HubSpotConnector
from app.modules.integrations.connectors.jira import JiraConnector
from app.modules.integrations.connectors.salesforce import SalesforceConnector
from app.modules.integrations.connectors.sendgrid import SendGridConnector
from app.modules.integrations.connectors.slack import SlackConnector
from app.modules.integrations.connectors.stripe import StripeConnector
from app.modules.integrations.models import (
    IntegrationConfig,
    IntegrationProvider,
    IntegrationStatus,
    IntegrationSyncLog,
    SyncDirection,
)
from app.modules.integrations.repository import IntegrationRepository
from app.modules.integrations.schemas import (
    IntegrationConfigResponse,
    IntegrationConnectRequest,
    IntegrationDirectoryItem,
    IntegrationSyncLogResponse,
    IntegrationUpdateRequest,
    TriggerSyncRequest,
    TriggerSyncResponse,
)

logger = logging.getLogger("NexusCRM.Integrations.Service")

DIRECTORY_METADATA: Dict[IntegrationProvider, Dict[str, Any]] = {
    IntegrationProvider.SLACK: {
        "name": "Slack Enterprise",
        "category": "Communication",
        "description": "Stream high-priority deal notifications, AI lead alerts, and task SLA warnings into Slack channels.",
        "icon_name": "MessageSquare",
        "supported_sync_directions": [SyncDirection.OUTBOUND],
        "features": ["Deal Won Celebrations", "High-Value Lead Alerts", "Task SLA Notifications", "Slash Commands"],
        "setup_guide_url": "https://docs.nexuscrm.io/integrations/slack",
    },
    IntegrationProvider.SALESFORCE: {
        "name": "Salesforce CRM",
        "category": "CRM & Pipeline",
        "description": "Bi-directional real-time synchronization of Accounts, Contacts, Leads, and Opportunities.",
        "icon_name": "Cloud",
        "supported_sync_directions": [SyncDirection.INBOUND, SyncDirection.OUTBOUND, SyncDirection.BIDIRECTIONAL],
        "features": ["Bi-directional Object Sync", "SOQL Query Engine", "Custom Field Mapping", "Change Data Capture (CDC)"],
        "setup_guide_url": "https://docs.nexuscrm.io/integrations/salesforce",
    },
    IntegrationProvider.HUBSPOT: {
        "name": "HubSpot Marketing & CRM",
        "category": "Marketing Automation",
        "description": "Sync marketing qualified leads, email engagement history, and deals with HubSpot CRM.",
        "icon_name": "Layers",
        "supported_sync_directions": [SyncDirection.INBOUND, SyncDirection.OUTBOUND, SyncDirection.BIDIRECTIONAL],
        "features": ["Contact Lifecycle Sync", "Form Submissions Ingestion", "Deal Pipeline Mirroring", "Custom Property Mapping"],
        "setup_guide_url": "https://docs.nexuscrm.io/integrations/hubspot",
    },
    IntegrationProvider.STRIPE: {
        "name": "Stripe Payments & Billing",
        "category": "Finance & Billing",
        "description": "Sync customer billing records, multi-currency invoices, subscriptions, and dunning workflows.",
        "icon_name": "CreditCard",
        "supported_sync_directions": [SyncDirection.INBOUND, SyncDirection.OUTBOUND, SyncDirection.BIDIRECTIONAL],
        "features": ["Invoice Payment Reconciliation", "Subscription Lifecycle", "Automated Dunning Alerts", "Customer Portal SSO"],
        "setup_guide_url": "https://docs.nexuscrm.io/integrations/stripe",
    },
    IntegrationProvider.JIRA: {
        "name": "Atlassian Jira Service Desk",
        "category": "Customer Support",
        "description": "Link customer accounts directly to engineering tickets, bug reports, and resolution SLA timers.",
        "icon_name": "Bug",
        "supported_sync_directions": [SyncDirection.INBOUND, SyncDirection.OUTBOUND, SyncDirection.BIDIRECTIONAL],
        "features": ["Escalation Ticket Creation", "Issue Status Webhooks", "SLA Resolution Sync", "Account Health Correlation"],
        "setup_guide_url": "https://docs.nexuscrm.io/integrations/jira",
    },
    IntegrationProvider.SENDGRID: {
        "name": "Twilio SendGrid Mailer",
        "category": "Email Marketing",
        "description": "Deliver transactional emails, sales campaign sequences, and track open/click telemetry.",
        "icon_name": "Mail",
        "supported_sync_directions": [SyncDirection.OUTBOUND],
        "features": ["Dynamic Template Engine", "Email Delivery Telemetry", "Click & Open Tracking", "Bounce Suppression Lists"],
        "setup_guide_url": "https://docs.nexuscrm.io/integrations/sendgrid",
    },
    IntegrationProvider.ZAPIER: {
        "name": "Zapier Automation Platform",
        "category": "Workflow Automation",
        "description": "Connect NexusCRM with 5,000+ business applications using instant triggers and actions.",
        "icon_name": "Zap",
        "supported_sync_directions": [SyncDirection.BIDIRECTIONAL],
        "features": ["Instant Webhook Triggers", "Custom Actions", "Multi-Step Zaps", "Filter Rules"],
        "setup_guide_url": "https://docs.nexuscrm.io/integrations/zapier",
    },
    IntegrationProvider.QUICKBOOKS: {
        "name": "Intuit QuickBooks Online",
        "category": "Finance & Billing",
        "description": "Sync charts of accounts, tax categories, customer invoices, and general ledger receipts.",
        "icon_name": "FileText",
        "supported_sync_directions": [SyncDirection.BIDIRECTIONAL],
        "features": ["General Ledger Sync", "Tax Calculation Rules", "Payment Matching", "Vendor & Customer Records"],
        "setup_guide_url": "https://docs.nexuscrm.io/integrations/quickbooks",
    },
}


class IntegrationService:
    def __init__(self, session: AsyncSession):
        self.session = session
        self.repo = IntegrationRepository(session)

    def _get_connector(self, config: IntegrationConfig) -> BaseConnector:
        connectors = {
            IntegrationProvider.SLACK: SlackConnector,
            IntegrationProvider.SALESFORCE: SalesforceConnector,
            IntegrationProvider.HUBSPOT: HubSpotConnector,
            IntegrationProvider.STRIPE: StripeConnector,
            IntegrationProvider.JIRA: JiraConnector,
            IntegrationProvider.SENDGRID: SendGridConnector,
        }
        connector_cls = connectors.get(config.provider)
        if not connector_cls:
            raise ValidationException(f"Unsupported provider connector: {config.provider}")
        return connector_cls(config)

    async def get_directory(self, org_id: str) -> List[IntegrationDirectoryItem]:
        configs = await self.repo.list_configs(org_id)
        config_by_provider = {c.provider: c for c in configs}

        items = []
        for provider, meta in DIRECTORY_METADATA.items():
            cfg = config_by_provider.get(provider)
            is_connected = cfg is not None and cfg.status == IntegrationStatus.CONNECTED
            status = cfg.status if cfg else IntegrationStatus.DISCONNECTED
            items.append(
                IntegrationDirectoryItem(
                    provider=provider,
                    name=meta["name"],
                    category=meta["category"],
                    description=meta["description"],
                    icon_name=meta["icon_name"],
                    is_connected=is_connected,
                    status=status,
                    config_id=cfg.id if cfg else None,
                    last_synced_at=cfg.last_synced_at if cfg else None,
                    supported_sync_directions=meta["supported_sync_directions"],
                    features=meta["features"],
                    setup_guide_url=meta["setup_guide_url"],
                )
            )
        return items

    async def connect_integration(self, org_id: str, payload: IntegrationConnectRequest) -> IntegrationConfigResponse:
        existing = await self.repo.get_config_by_provider(org_id, payload.provider)
        if existing:
            config = existing
        else:
            meta = DIRECTORY_METADATA.get(payload.provider, {})
            config = IntegrationConfig(
                id=str(uuid.uuid4()),
                organization_id=org_id,
                provider=payload.provider,
                name=payload.name or meta.get("name", payload.provider.value),
            )

        config.api_key_encrypted = payload.api_key or config.api_key_encrypted
        config.access_token_encrypted = payload.access_token or config.access_token_encrypted
        config.refresh_token_encrypted = payload.refresh_token or config.refresh_token_encrypted
        config.webhook_secret = payload.webhook_secret or config.webhook_secret
        config.instance_url = payload.instance_url or config.instance_url
        config.sync_direction = payload.sync_direction
        config.settings = payload.settings or config.settings
        config.field_mappings = payload.field_mappings or config.field_mappings
        config.status = IntegrationStatus.CONNECTED
        config.last_error_message = None

        # Verify connection
        connector = self._get_connector(config)
        test_res = await connector.test_connection()
        if not test_res.get("connected", True):
            config.status = IntegrationStatus.ERROR
            config.last_error_message = test_res.get("error", "Connection handshake failed")

        saved = await self.repo.save_config(config)
        return IntegrationConfigResponse.model_validate(saved)

    async def disconnect_integration(self, org_id: str, config_id: str) -> None:
        config = await self.repo.get_config_by_id(org_id, config_id)
        if not config:
            raise EntityNotFoundException("IntegrationConfig", config_id)
        await self.repo.delete_config(config)

    async def trigger_sync(self, org_id: str, config_id: str, payload: TriggerSyncRequest) -> TriggerSyncResponse:
        config = await self.repo.get_config_by_id(org_id, config_id)
        if not config:
            raise EntityNotFoundException("IntegrationConfig", config_id)

        t0 = time.time()
        connector = self._get_connector(config)

        inbound_res = await connector.sync_inbound(payload.entity_types)
        outbound_res = await connector.sync_outbound(payload.entity_types)

        duration_ms = int((time.time() - t0) * 1000)
        total_records = inbound_res.get("total_records_synced", 0) + outbound_res.get("total_records_pushed", 0)

        config.last_synced_at = datetime.now(timezone.utc)
        config.total_sync_count += 1
        await self.repo.save_config(config)

        # Record Log
        log = IntegrationSyncLog(
            id=str(uuid.uuid4()),
            config_id=config.id,
            organization_id=org_id,
            provider=config.provider,
            sync_type="MANUAL_TRIGGER" if not payload.dry_run else "DRY_RUN",
            records_synced=total_records,
            records_failed=0,
            duration_ms=duration_ms,
            status="SUCCESS",
            details={"inbound": inbound_res, "outbound": outbound_res},
        )
        await self.repo.record_sync_log(log)

        return TriggerSyncResponse(
            sync_id=log.id,
            provider=config.provider,
            status="SUCCESS",
            records_processed=total_records,
            duration_ms=duration_ms,
            details={"inbound": inbound_res, "outbound": outbound_res},
        )

    async def list_sync_logs(self, org_id: str, config_id: Optional[str] = None, limit: int = 50) -> List[IntegrationSyncLogResponse]:
        logs = await self.repo.list_sync_logs(org_id, config_id=config_id, limit=limit)
        return [IntegrationSyncLogResponse.model_validate(l) for l in logs]
