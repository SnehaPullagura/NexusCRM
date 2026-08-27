from typing import List
from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.ext.asyncio import AsyncSession
from app.api.dependencies import get_current_organization_id, get_db_session, require_permission
from app.modules.documents.schemas import (
    DocumentTemplateCreate,
    DocumentTemplateResponse,
    GeneratedDocumentResponse,
    GenerateDocumentRequest,
)
from app.modules.documents.service import DocumentService
from app.shared.schemas import APIResponse

router = APIRouter(prefix="/documents", tags=["Enterprise Document Generation & PDF Proposal Engine"])


def get_document_service(session: AsyncSession = Depends(get_db_session)) -> DocumentService:
    return DocumentService(session)


@router.get(
    "/templates",
    response_model=APIResponse[List[DocumentTemplateResponse]],
    summary="List all document templates for organization",
    dependencies=[Depends(require_permission("organization:read"))],
)
async def list_templates(
    org_id: str = Depends(get_current_organization_id),
    service: DocumentService = Depends(get_document_service),
):
    templates = await service.list_templates(org_id)
    return APIResponse.ok(data=templates)


@router.post(
    "/templates",
    response_model=APIResponse[DocumentTemplateResponse],
    status_code=status.HTTP_201_CREATED,
    summary="Create a new document template with merge tags",
    dependencies=[Depends(require_permission("organization:admin"))],
)
async def create_template(
    payload: DocumentTemplateCreate,
    org_id: str = Depends(get_current_organization_id),
    service: DocumentService = Depends(get_document_service),
):
    template = await service.create_template(org_id, payload)
    return APIResponse.created(data=template)


@router.delete(
    "/templates/{template_id}",
    response_model=APIResponse[dict],
    summary="Delete a custom document template",
    dependencies=[Depends(require_permission("organization:admin"))],
)
async def delete_template(
    template_id: str,
    org_id: str = Depends(get_current_organization_id),
    service: DocumentService = Depends(get_document_service),
):
    await service.delete_template(org_id, template_id)
    return APIResponse.ok(data={"deleted": True, "template_id": template_id})


@router.post(
    "/generate",
    response_model=APIResponse[GeneratedDocumentResponse],
    status_code=status.HTTP_201_CREATED,
    summary="Generate a rendered document with hydrated merge variables",
    dependencies=[Depends(require_permission("organization:read"))],
)
async def generate_document(
    payload: GenerateDocumentRequest,
    org_id: str = Depends(get_current_organization_id),
    service: DocumentService = Depends(get_document_service),
):
    doc = await service.generate_document(org_id, payload)
    return APIResponse.created(data=doc)


@router.get(
    "/generated",
    response_model=APIResponse[List[GeneratedDocumentResponse]],
    summary="List all generated documents in workspace",
    dependencies=[Depends(require_permission("organization:read"))],
)
async def list_generated_documents(
    limit: int = Query(default=50, ge=1, le=200),
    org_id: str = Depends(get_current_organization_id),
    service: DocumentService = Depends(get_document_service),
):
    docs = await service.list_documents(org_id, limit=limit)
    return APIResponse.ok(data=docs)


@router.get(
    "/generated/{document_id}",
    response_model=APIResponse[GeneratedDocumentResponse],
    summary="Get single rendered document by ID",
    dependencies=[Depends(require_permission("organization:read"))],
)
async def get_generated_document(
    document_id: str,
    org_id: str = Depends(get_current_organization_id),
    service: DocumentService = Depends(get_document_service),
):
    doc = await service.get_document(org_id, document_id)
    return APIResponse.ok(data=doc)
