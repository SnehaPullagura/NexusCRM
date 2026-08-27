from typing import List, Optional
from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.ext.asyncio import AsyncSession
from app.api.dependencies import get_current_organization_id, get_db_session, require_permission
from app.modules.knowledge_base.schemas import (
    ArticleFeedbackRequest,
    KnowledgeArticleCreate,
    KnowledgeArticleResponse,
)
from app.modules.knowledge_base.service import KnowledgeBaseService
from app.shared.schemas import APIResponse

router = APIRouter(prefix="/knowledge", tags=["Enterprise Knowledge Base, Help Center & Internal Wiki"])


def get_knowledge_service(session: AsyncSession = Depends(get_db_session)) -> KnowledgeBaseService:
    return KnowledgeBaseService(session)


@router.get(
    "/articles",
    response_model=APIResponse[List[KnowledgeArticleResponse]],
    summary="List and search published knowledge base articles",
    dependencies=[Depends(require_permission("organization:read"))],
)
async def list_articles(
    category: Optional[str] = Query(default=None),
    search: Optional[str] = Query(default=None),
    limit: int = Query(default=50, ge=1, le=200),
    org_id: str = Depends(get_current_organization_id),
    service: KnowledgeBaseService = Depends(get_knowledge_service),
):
    articles = await service.list_articles(org_id, category=category, search_query=search, limit=limit)
    return APIResponse.ok(data=articles)


@router.post(
    "/articles",
    response_model=APIResponse[KnowledgeArticleResponse],
    status_code=status.HTTP_201_CREATED,
    summary="Publish new knowledge base article",
    dependencies=[Depends(require_permission("organization:read"))],
)
async def create_article(
    payload: KnowledgeArticleCreate,
    org_id: str = Depends(get_current_organization_id),
    service: KnowledgeBaseService = Depends(get_knowledge_service),
):
    article = await service.create_article(org_id, payload)
    return APIResponse.created(data=article)


@router.get(
    "/articles/{article_id}",
    response_model=APIResponse[KnowledgeArticleResponse],
    summary="Read article and record view count",
    dependencies=[Depends(require_permission("organization:read"))],
)
async def get_article(
    article_id: str,
    org_id: str = Depends(get_current_organization_id),
    service: KnowledgeBaseService = Depends(get_knowledge_service),
):
    article = await service.get_article(org_id, article_id)
    return APIResponse.ok(data=article)


@router.post(
    "/articles/{article_id}/feedback",
    response_model=APIResponse[KnowledgeArticleResponse],
    summary="Submit helpfulness feedback on knowledge base article",
    dependencies=[Depends(require_permission("organization:read"))],
)
async def record_feedback(
    article_id: str,
    payload: ArticleFeedbackRequest,
    org_id: str = Depends(get_current_organization_id),
    service: KnowledgeBaseService = Depends(get_knowledge_service),
):
    article = await service.record_feedback(org_id, article_id, payload)
    return APIResponse.ok(data=article)


@router.delete(
    "/articles/{article_id}",
    response_model=APIResponse[dict],
    summary="Delete knowledge base article",
    dependencies=[Depends(require_permission("organization:admin"))],
)
async def delete_article(
    article_id: str,
    org_id: str = Depends(get_current_organization_id),
    service: KnowledgeBaseService = Depends(get_knowledge_service),
):
    await service.delete_article(org_id, article_id)
    return APIResponse.ok(data={"deleted": True, "article_id": article_id})
