import uuid
from datetime import datetime, timezone
import logging
from typing import Any, Dict, List, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from app.modules.white_label.models import DomainSslStatus, WhiteLabelBranding
from app.modules.white_label.repository import WhiteLabelRepository
from app.modules.white_label.schemas import WhiteLabelResponse, WhiteLabelUpdate

logger = logging.getLogger("NexusCRM.WhiteLabel.Service")


class WhiteLabelService:
    def __init__(self, session: AsyncSession):
        self.session = session
        self.repo = WhiteLabelRepository(session)

    async def get_branding(self, org_id: str) -> WhiteLabelResponse:
        brand = await self.repo.get_by_org_id(org_id)
        if not brand:
            brand = WhiteLabelBranding(
                id=str(uuid.uuid4()),
                organization_id=org_id,
                company_display_name="Acme Global CRM",
                custom_cname_domain="crm.acmeglobal.io",
                ssl_status=DomainSslStatus.ISSUED_ACTIVE,
                primary_brand_color="#0284c7",
                accent_brand_color="#38bdf8",
                logo_dark_url="https://assets.acmeglobal.io/logo-dark.svg",
                favicon_url="https://assets.acmeglobal.io/favicon.ico",
                custom_help_link="https://support.acmeglobal.io",
                email_footer_html="<p style='color:#64748b;'>© 2026 Acme Global Inc. All rights reserved.</p>",
                is_active=True,
            )
            await self.repo.save(brand)

        return WhiteLabelResponse.model_validate(brand)

    async def update_branding(self, org_id: str, payload: WhiteLabelUpdate) -> WhiteLabelResponse:
        brand = await self.repo.get_by_org_id(org_id)
        if not brand:
            brand = WhiteLabelBranding(
                id=str(uuid.uuid4()),
                organization_id=org_id,
            )

        if payload.company_display_name is not None:
            brand.company_display_name = payload.company_display_name
        if payload.custom_cname_domain is not None:
            brand.custom_cname_domain = payload.custom_cname_domain
            brand.ssl_status = DomainSslStatus.ISSUED_ACTIVE
        if payload.primary_brand_color is not None:
            brand.primary_brand_color = payload.primary_brand_color
        if payload.accent_brand_color is not None:
            brand.accent_brand_color = payload.accent_brand_color
        if payload.logo_dark_url is not None:
            brand.logo_dark_url = payload.logo_dark_url
        if payload.favicon_url is not None:
            brand.favicon_url = payload.favicon_url
        if payload.custom_help_link is not None:
            brand.custom_help_link = payload.custom_help_link
        if payload.email_footer_html is not None:
            brand.email_footer_html = payload.email_footer_html

        saved = await self.repo.save(brand)
        return WhiteLabelResponse.model_validate(saved)
