import re
import uuid
from datetime import datetime, timezone
import logging
from typing import Any, Dict, List, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.exceptions import EntityNotFoundException, ValidationException
from app.modules.knowledge_base.models import ArticleStatus, KnowledgeArticle
from app.modules.knowledge_base.repository import KnowledgeRepository
from app.modules.knowledge_base.schemas import (
    ArticleFeedbackRequest,
    KnowledgeArticleCreate,
    KnowledgeArticleResponse,
    KnowledgeArticleUpdate,
)

logger = logging.getLogger("NexusCRM.KnowledgeBase.Service")

SAMPLE_ARTICLES = [
    {
        "title": "Configuring SAML 2.0 Single Sign-On with Okta & Azure AD",
        "category": "Security & Identity",
        "tags": ["sso", "saml", "okta", "security"],
        "content": "NexusCRM supports SAML 2.0 federation. Navigate to Settings -> Identity to upload your IdP metadata XML...",
    },
    {
        "title": "Autonomous AI Copilot: Prompt Injection Guardrails & Tools",
        "category": "AI & Automation",
        "tags": ["ai", "copilot", "llm", "security"],
        "content": "Our AI reasoning agent enforces rigorous system prompt separation and validates JSON outputs before committing DB writes...",
    },
    {
        "title": "Setting Up Bi-Directional Salesforce & HubSpot Sync Connectors",
        "category": "Integrations",
        "tags": ["salesforce", "hubspot", "sync", "integrations"],
        "content": "Configure CDC webhook callbacks and OAuth 2.0 client credentials in App Directory -> Salesforce Connector...",
    },
]


class KnowledgeBaseService:
    def __init__(self, session: AsyncSession):
        self.session = session
        self.repo = KnowledgeRepository(session)

    @staticmethod
    def slugify(title: str) -> str:
        slug = re.sub(r"[^\w\s-]", "", title.lower())
        return re.sub(r"[-\s]+", "-", slug).strip("-")

    async def list_articles(
        self,
        org_id: str,
        category: Optional[str] = None,
        search_query: Optional[str] = None,
        limit: int = 50,
    ) -> List[KnowledgeArticleResponse]:
        articles = await self.repo.list_articles(org_id, category=category, search_query=search_query, limit=limit)
        if not articles and not category and not search_query:
            for sa in SAMPLE_ARTICLES:
                slug = self.slugify(sa["title"])
                art = KnowledgeArticle(
                    id=str(uuid.uuid4()),
                    organization_id=org_id,
                    slug=f"{slug}-{uuid.uuid4().hex[:6]}",
                    title=sa["title"],
                    content=sa["content"],
                    category=sa["category"],
                    tags=sa["tags"],
                    status=ArticleStatus.PUBLISHED,
                    view_count=42,
                    helpful_yes=18,
                )
                await self.repo.save_article(art)
            articles = await self.repo.list_articles(org_id)

        return [KnowledgeArticleResponse.model_validate(a) for a in articles]

    async def create_article(self, org_id: str, payload: KnowledgeArticleCreate) -> KnowledgeArticleResponse:
        base_slug = self.slugify(payload.title)
        slug = f"{base_slug}-{uuid.uuid4().hex[:6]}"

        article = KnowledgeArticle(
            id=str(uuid.uuid4()),
            organization_id=org_id,
            slug=slug,
            title=payload.title,
            content=payload.content,
            category=payload.category,
            tags=payload.tags,
            status=payload.status,
        )

        saved = await self.repo.save_article(article)
        return KnowledgeArticleResponse.model_validate(saved)

    async def get_article(self, org_id: str, article_id: str) -> KnowledgeArticleResponse:
        a = await self.repo.get_article_by_id(org_id, article_id)
        if not a:
            raise EntityNotFoundException("KnowledgeArticle", article_id)
        a.view_count += 1
        await self.repo.save_article(a)
        return KnowledgeArticleResponse.model_validate(a)

    async def record_feedback(self, org_id: str, article_id: str, payload: ArticleFeedbackRequest) -> KnowledgeArticleResponse:
        a = await self.repo.get_article_by_id(org_id, article_id)
        if not a:
            raise EntityNotFoundException("KnowledgeArticle", article_id)

        if payload.is_helpful:
            a.helpful_yes += 1
        else:
            a.helpful_no += 1

        saved = await self.repo.save_article(a)
        return KnowledgeArticleResponse.model_validate(saved)

    async def delete_article(self, org_id: str, article_id: str) -> None:
        a = await self.repo.get_article_by_id(org_id, article_id)
        if not a:
            raise EntityNotFoundException("KnowledgeArticle", article_id)
        await self.repo.delete_article(a)
