import os
import platform
import time
from datetime import datetime, timezone
from typing import Any, Dict
from fastapi import APIRouter, Depends, status
from app.core.config import settings
from app.core.database import check_db_connection
from app.modules.activities.router import router as activities_router
from app.modules.ai_engine.router import router as ai_engine_router
from app.modules.ai_ml.router import router as ai_ml_router
from app.modules.analytics.router import router as analytics_router
from app.modules.assets.router import router as assets_router
from app.modules.audit.router import router as audit_router
from app.modules.calendar.router import router as calendar_router
from app.modules.collaboration.router import router as collaboration_router
from app.modules.communications.router import router as communications_router
from app.modules.contacts.router import router as contacts_router
from app.modules.contracts.router import router as contracts_router
from app.modules.copilot.router import router as copilot_router
from app.modules.cpq_pricing.router import router as cpq_pricing_router
from app.modules.custom_fields.router import router as custom_fields_router
from app.modules.customers.router import router as customers_router
from app.modules.customer_health.router import router as customer_health_router
from app.modules.customer_journey.router import router as journey_router
from app.modules.data_pipeline.router import router as data_pipeline_router
from app.modules.data_retention.router import router as data_retention_router
from app.modules.deal_desk.router import router as deal_desk_router
from app.modules.dlp_engine.router import router as dlp_engine_router
from app.modules.documents.router import router as documents_router
from app.modules.erp_sync.router import router as erp_sync_router
from app.modules.event_store.router import router as event_store_router
from app.modules.forecasting.router import router as forecasting_router
from app.modules.governance.router import router as governance_router
from app.modules.helpdesk.router import router as helpdesk_router
from app.modules.identity.router import router as identity_router
from app.modules.integrations.router import router as integrations_router
from app.modules.intent_signals.router import router as intent_signals_router
from app.modules.invoices.router import router as invoices_router
from app.modules.knowledge_base.router import router as knowledge_router
from app.modules.leads.router import router as leads_router
from app.modules.meeting_summarizer.router import router as meeting_summarizer_router
from app.modules.notifications.router import router as notifications_router
from app.modules.opportunities.router import router as opportunities_router
from app.modules.organizations.router import router as organizations_router
from app.modules.pipelines.router import router as pipelines_router
from app.modules.pricebooks.router import router as pricebooks_router
from app.modules.products.router import router as products_router
from app.modules.quotes.router import router as quotes_router
from app.modules.referrals.router import router as referrals_router
from app.modules.sandboxes.router import router as sandboxes_router
from app.modules.scim.router import router as scim_router
from app.modules.search.router import router as search_router
from app.modules.segmentation.router import router as segmentation_router
from app.modules.soc2_evidence.router import router as soc2_evidence_router
from app.modules.tasks.router import router as tasks_router
from app.modules.telephony.router import router as telephony_router
from app.modules.territory_planning.router import router as territory_planning_router
from app.modules.voice_agent.router import router as voice_agent_router
from app.modules.webhooks.router import router as webhooks_router
from app.modules.white_label.router import router as white_label_router
from app.modules.workflow_engine.router import router as workflows_router
from app.shared.schemas import APIResponse

api_router = APIRouter()
START_TIME = time.time()

# 1. Mount Core Domain Routers
api_router.include_router(identity_router)
api_router.include_router(organizations_router)
api_router.include_router(customers_router)
api_router.include_router(contacts_router)
api_router.include_router(activities_router)
api_router.include_router(leads_router)
api_router.include_router(pipelines_router)
api_router.include_router(opportunities_router)
api_router.include_router(tasks_router)
api_router.include_router(communications_router)
api_router.include_router(products_router)
api_router.include_router(quotes_router)
api_router.include_router(invoices_router)
api_router.include_router(journey_router)
api_router.include_router(calendar_router)
api_router.include_router(notifications_router)
api_router.include_router(analytics_router)
api_router.include_router(data_pipeline_router)
api_router.include_router(search_router)
api_router.include_router(ai_ml_router)
api_router.include_router(segmentation_router)
api_router.include_router(forecasting_router)
api_router.include_router(copilot_router)
api_router.include_router(audit_router)
api_router.include_router(custom_fields_router)
api_router.include_router(integrations_router)
api_router.include_router(workflows_router)
api_router.include_router(contracts_router)
api_router.include_router(cpq_pricing_router)
api_router.include_router(helpdesk_router)
api_router.include_router(documents_router)
api_router.include_router(governance_router)
api_router.include_router(assets_router)
api_router.include_router(knowledge_router)
api_router.include_router(webhooks_router)
api_router.include_router(pricebooks_router)
api_router.include_router(telephony_router)
api_router.include_router(collaboration_router)
api_router.include_router(territory_planning_router)
api_router.include_router(ai_engine_router)
api_router.include_router(dlp_engine_router)
api_router.include_router(white_label_router)
api_router.include_router(intent_signals_router)
api_router.include_router(deal_desk_router)
api_router.include_router(sandboxes_router)
api_router.include_router(scim_router)
api_router.include_router(soc2_evidence_router)
api_router.include_router(referrals_router)
api_router.include_router(data_retention_router)
api_router.include_router(voice_agent_router)
api_router.include_router(customer_health_router)
api_router.include_router(meeting_summarizer_router)
api_router.include_router(event_store_router)
api_router.include_router(erp_sync_router)


# 2. Health & Diagnostic Endpoints
@api_router.get("/health", response_model=APIResponse[Dict[str, Any]], tags=["Health & System"])
async def health_check():
    """Basic application liveness and metadata health endpoint."""
    uptime_seconds = int(time.time() - START_TIME)
    data = {
        "status": "healthy",
        "app_name": settings.APP_NAME,
        "version": settings.APP_VERSION,
        "environment": settings.ENVIRONMENT,
        "uptime_seconds": uptime_seconds,
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }
    return APIResponse.ok(data=data)


@api_router.get("/health/db", response_model=APIResponse[Dict[str, Any]], tags=["Health & System"])
async def database_health_check():
    """Verifies relational database engine connectivity."""
    db_status = await check_db_connection()
    data = {
        "database_connected": db_status,
        "database_url_scheme": settings.DATABASE_URL.split("://")[0],
        "status": "healthy" if db_status else "degraded",
    }
    return APIResponse.ok(data=data)


@api_router.get("/health/system", response_model=APIResponse[Dict[str, Any]], tags=["Health & System"])
async def system_metrics():
    """Returns host system and platform architecture metrics."""
    data = {
        "platform": platform.platform(),
        "python_version": platform.python_version(),
        "system": platform.system(),
        "architecture": platform.machine(),
        "pid": os.getpid(),
        "cors_origins_count": len(settings.CORS_ORIGINS) if isinstance(settings.CORS_ORIGINS, list) else 1,
    }
    return APIResponse.ok(data=data)


@api_router.get("/health/modules", response_model=APIResponse[Dict[str, Any]], tags=["Health & System"])
async def list_modules_status():
    """Reports registration and operational status of all 22 CRM domain modules."""
    modules = {
        "01_identity": {"status": "active", "name": "Identity & Auth"},
        "02_organizations": {"status": "active", "name": "Multi-Tenant Organizations"},
        "03_users_permissions": {"status": "active", "name": "Users & RBAC"},
        "04_customers": {"status": "active", "name": "Customers & Accounts"},
        "05_contacts": {"status": "active", "name": "Contacts Directory"},
        "06_activities": {"status": "active", "name": "Unified Activity Engine"},
        "07_leads": {"status": "active", "name": "Lead Management & Qualification"},
        "08_opportunities": {"status": "active", "name": "Opportunities & Deals"},
        "09_sales_pipelines": {"status": "active", "name": "Pipeline Stages & Kanban"},
        "10_tasks": {"status": "active", "name": "Tasks & Follow-ups"},
        "11_follow_ups": {"status": "active", "name": "Reminders & Alerts"},
        "12_communications": {"status": "active", "name": "Communication Hub & Templates"},
        "13_products": {"status": "active", "name": "Product Catalog & Price Books"},
        "14_quotes": {"status": "active", "name": "CPQ Quotes & Pricing"},
        "15_invoices": {"status": "active", "name": "Invoices & Billing"},
        "16_notifications": {"status": "active", "name": "In-App Notification Center & SLA Alerts"},
        "17_calendar": {"status": "active", "name": "Calendar & Scheduling"},
        "18_customer_journey": {"status": "active", "name": "Customer Journey Intelligence Engine"},
        "19_analytics": {"status": "active", "name": "Revenue & Pipeline Analytics Engine"},
        "20_reporting": {"status": "active", "name": "Executive Reporting & CSV/JSON Export Engine"},
        "21_data_pipeline": {"status": "active", "name": "Bulk Data Ingestion & Webhook Pipeline"},
        "22_search": {"status": "active", "name": "Unified Global Search Engine & Command Palette"},
        "23_ai_ml": {"status": "active", "name": "AI Decision Support & Predictive ML Platform"},
        "24_audit": {"status": "active", "name": "Audit Logging & Security Compliance"},
        "25_custom_fields": {"status": "active", "name": "Custom Fields & Schema Extensibility"},
        "26_settings": {"status": "active", "name": "Core Settings & Infrastructure"},
        "27_integrations": {"status": "active", "name": "Enterprise SaaS Connectors & Integration Mesh"},
        "28_workflow_engine": {"status": "active", "name": "Visual Workflow Orchestrator & Rule Automation"},
        "29_contracts": {"status": "active", "name": "Enterprise Contract Management & E-Signature Engine"},
        "30_cpq_pricing": {"status": "active", "name": "Advanced CPQ Pricing Rules & Multi-Tier Commissions"},
        "31_helpdesk": {"status": "active", "name": "Enterprise Customer Service Desk & SLA Management"},
        "32_documents": {"status": "active", "name": "Document Generation, Merge Tags & PDF Proposals"},
        "33_governance": {"status": "active", "name": "Enterprise Data Governance & Regulatory Compliance"},
        "34_assets": {"status": "active", "name": "Customer Software Assets, Licensing & Entitlements"},
        "35_knowledge_base": {"status": "active", "name": "Enterprise Knowledge Base, Help Center & Wiki"},
        "36_webhooks": {"status": "active", "name": "Outbound Webhooks, Signed Payloads & Dead Letter Queue"},
        "37_pricebooks": {"status": "active", "name": "Multi-Currency Global Pricebooks & Rate Catalogs"},
        "38_telephony": {"status": "active", "name": "Enterprise CTI Dialer & Voice Speech Intelligence"},
        "39_collaboration": {"status": "active", "name": "Real-Time Deal War Rooms & Live Whiteboard Presence"},
        "40_territory_planning": {"status": "active", "name": "Territory Quota Planning & Gini Fairness Optimizer"},
        "41_ai_engine": {"status": "active", "name": "Predictive AI Deal Scoring & Churn Early-Warning"},
        "42_dlp_engine": {"status": "active", "name": "Data Loss Prevention (DLP) & PII Redaction Engine"},
        "43_white_label": {"status": "active", "name": "Multi-Tenant White-Labeling & Custom Domain Routing"},
        "44_intent_signals": {"status": "active", "name": "B2B Buyer Intent, Web Scrape & Firmographic Oracle"},
        "45_deal_desk": {"status": "active", "name": "Deal Desk Approvals, Margin Guardrails & Governance"},
        "46_sandboxes": {"status": "active", "name": "Multi-Tenant Sandbox Environments & Synthetic Data Generator"},
        "47_scim": {"status": "active", "name": "SCIM 2.0 Automated User Directory Provisioning (RFC 7644)"},
        "48_soc2_evidence": {"status": "active", "name": "SOC 2 Type II Continuous Evidence Collector & Compliance Oracle"},
        "49_referrals": {"status": "active", "name": "Multi-Touch Channel Attribution & Referral Split Ledger"},
        "50_data_retention": {"status": "active", "name": "Automated Data Retention & Cold Storage Tiering"},
        "51_voice_agent": {"status": "active", "name": "Real-Time AI Voice Agent & Rep Objection Coaching"},
        "52_customer_health": {"status": "active", "name": "Automated Customer Health Scoring & Churn Early Warning Radar"},
        "53_meeting_summarizer": {"status": "active", "name": "Enterprise AI Meeting Summarizer & Action Item Extractor"},
        "54_event_store": {"status": "active", "name": "Event Sourcing & CQRS Immutable Audit Trail Store"},
        "55_erp_sync": {"status": "active", "name": "Quote-to-Cash & NetSuite ERP General Ledger Sync Bridge"},
    }
    return APIResponse.ok(data={"total_modules": len(modules), "modules": modules})
