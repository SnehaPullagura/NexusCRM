import uuid
from datetime import datetime, timezone
import logging
from typing import Any, Dict, List, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.exceptions import EntityNotFoundException, ValidationException
from app.modules.documents.generator import DocumentGenerator
from app.modules.documents.models import DocumentStatus, DocumentTemplate, GeneratedDocument
from app.modules.documents.repository import DocumentRepository
from app.modules.documents.schemas import (
    DocumentTemplateCreate,
    DocumentTemplateResponse,
    GeneratedDocumentResponse,
    GenerateDocumentRequest,
)
from app.modules.documents.templates_catalog import CATALOG_TEMPLATES

logger = logging.getLogger("NexusCRM.Documents.Service")


class DocumentService:
    def __init__(self, session: AsyncSession):
        self.session = session
        self.repo = DocumentRepository(session)

    async def list_templates(self, org_id: str) -> List[DocumentTemplateResponse]:
        templates = await self.repo.list_templates(org_id)
        if not templates:
            for t in CATALOG_TEMPLATES:
                tmpl = DocumentTemplate(
                    id=str(uuid.uuid4()),
                    organization_id=org_id,
                    name=t["name"],
                    document_type=t["document_type"],
                    description=t["description"],
                    html_template=t["html_template"].strip(),
                    supported_merge_tags=t["supported_merge_tags"],
                    is_default=True,
                )
                await self.repo.save_template(tmpl)
            templates = await self.repo.list_templates(org_id)

        return [DocumentTemplateResponse.model_validate(t) for t in templates]

    async def create_template(self, org_id: str, payload: DocumentTemplateCreate) -> DocumentTemplateResponse:
        tmpl = DocumentTemplate(
            id=str(uuid.uuid4()),
            organization_id=org_id,
            name=payload.name,
            document_type=payload.document_type,
            description=payload.description,
            html_template=payload.html_template,
            css_styles=payload.css_styles,
            supported_merge_tags=payload.supported_merge_tags,
            header_html=payload.header_html,
            footer_html=payload.footer_html,
            is_default=payload.is_default,
        )
        saved = await self.repo.save_template(tmpl)
        return DocumentTemplateResponse.model_validate(saved)

    async def delete_template(self, org_id: str, template_id: str) -> None:
        tmpl = await self.repo.get_template_by_id(org_id, template_id)
        if not tmpl:
            raise EntityNotFoundException("DocumentTemplate", template_id)
        await self.repo.delete_template(tmpl)

    async def generate_document(self, org_id: str, payload: GenerateDocumentRequest) -> GeneratedDocumentResponse:
        tmpl = await self.repo.get_template_by_id(org_id, payload.template_id)
        if not tmpl:
            raise EntityNotFoundException("DocumentTemplate", payload.template_id)

        rendered_html = DocumentGenerator.render_html_template(tmpl.html_template, payload.merge_data)
        checksum = DocumentGenerator.compute_sha256(rendered_html)
        file_size = len(rendered_html.encode("utf-8"))

        doc = GeneratedDocument(
            id=str(uuid.uuid4()),
            organization_id=org_id,
            template_id=tmpl.id,
            title=payload.title,
            document_type=tmpl.document_type,
            status=DocumentStatus.GENERATED,
            rendered_html=rendered_html,
            merge_data=payload.merge_data,
            file_size_bytes=file_size,
            checksum_sha256=checksum,
        )

        saved = await self.repo.save_document(doc)
        return GeneratedDocumentResponse.model_validate(saved)

    async def list_documents(self, org_id: str, limit: int = 50) -> List[GeneratedDocumentResponse]:
        docs = await self.repo.list_documents(org_id, limit=limit)
        return [GeneratedDocumentResponse.model_validate(d) for d in docs]

    async def get_document(self, org_id: str, doc_id: str) -> GeneratedDocumentResponse:
        d = await self.repo.get_document_by_id(org_id, doc_id)
        if not d:
            raise EntityNotFoundException("GeneratedDocument", doc_id)
        return GeneratedDocumentResponse.model_validate(d)
