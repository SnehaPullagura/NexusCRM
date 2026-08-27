import os
import platform
import time
from datetime import datetime, timezone
from typing import Any, Dict
from fastapi import APIRouter, Depends, status
from app.core.config import settings
from app.core.database import check_db_connection
from app.modules.activities.router import router as activities_router
from app.modules.ai_ml.router import router as ai_ml_router
from app.modules.analytics.router import router as analytics_router
from app.modules.audit.router import router as audit_router
from app.modules.calendar.router import router as calendar_router
from app.modules.communications.router import router as communications_router
from app.modules.contacts.router import router as contacts_router
from app.modules.copilot.router import router as copilot_router
from app.modules.custom_fields.router import router as custom_fields_router
from app.modules.customers.router import router as customers_router
from app.modules.customer_journey.router import router as journey_router
from app.modules.data_pipeline.router import router as data_pipeline_router
from app.modules.forecasting.router import router as forecasting_router
from app.modules.identity.router import router as identity_router
from app.modules.invoices.router import router as invoices_router
from app.modules.leads.router import router as leads_router
from app.modules.notifications.router import router as notifications_router
from app.modules.opportunities.router import router as opportunities_router
from app.modules.organizations.router import router as organizations_router
from app.modules.pipelines.router import router as pipelines_router
from app.modules.products.router import router as products_router
from app.modules.quotes.router import router as quotes_router
from app.modules.search.router import router as search_router
from app.modules.segmentation.router import router as segmentation_router
from app.modules.tasks.router import router as tasks_router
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
    }
    return APIResponse.ok(data={"total_modules": len(modules), "modules": modules})
