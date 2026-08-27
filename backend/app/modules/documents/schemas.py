from datetime import datetime
from typing import Any, Dict, List, Optional
from pydantic import BaseModel, ConfigDict, Field
from app.modules.documents.models import DocumentStatus, DocumentType


class DocumentTemplateCreate(BaseModel):
    name: str = Field(..., max_length=255)
    document_type: DocumentType
    description: Optional[str] = None
    html_template: str
    css_styles: Optional[str] = None
    supported_merge_tags: List[str] = Field(default_factory=list)
    header_html: Optional[str] = None
    footer_html: Optional[str] = None
    is_default: bool = False


class DocumentTemplateResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    organization_id: str
    name: str
    document_type: DocumentType
    description: Optional[str] = None
    html_template: str
    css_styles: Optional[str] = None
    supported_merge_tags: List[str]
    header_html: Optional[str] = None
    footer_html: Optional[str] = None
    is_default: bool
    created_at: datetime
    updated_at: datetime


class GenerateDocumentRequest(BaseModel):
    template_id: str
    title: str = Field(..., max_length=255)
    merge_data: Dict[str, Any] = Field(default_factory=dict)


class GeneratedDocumentResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    organization_id: str
    template_id: str
    title: str
    document_type: DocumentType
    status: DocumentStatus
    rendered_html: str
    merge_data: Dict[str, Any]
    file_size_bytes: int
    checksum_sha256: Optional[str] = None
    created_at: datetime
