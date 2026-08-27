from datetime import datetime
from typing import Any, Dict, List, Optional
from pydantic import BaseModel, ConfigDict, Field
from app.modules.white_label.models import DomainSslStatus


class WhiteLabelUpdate(BaseModel):
    company_display_name: Optional[str] = Field(default=None, max_length=255)
    custom_cname_domain: Optional[str] = Field(default=None, max_length=255)
    primary_brand_color: Optional[str] = Field(default=None, max_length=20)
    accent_brand_color: Optional[str] = Field(default=None, max_length=20)
    logo_dark_url: Optional[str] = None
    favicon_url: Optional[str] = None
    custom_help_link: Optional[str] = None
    email_footer_html: Optional[str] = None


class WhiteLabelResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    organization_id: str
    company_display_name: str
    custom_cname_domain: Optional[str] = None
    ssl_status: DomainSslStatus
    primary_brand_color: str
    accent_brand_color: str
    logo_dark_url: Optional[str] = None
    favicon_url: Optional[str] = None
    custom_help_link: Optional[str] = None
    email_footer_html: Optional[str] = None
    is_active: bool
    created_at: datetime
    updated_at: datetime
