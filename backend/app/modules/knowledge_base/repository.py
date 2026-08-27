from typing import List, Optional
from sqlalchemy import desc, select
from sqlalchemy.ext.asyncio import AsyncSession
from app.modules.knowledge_base.models import ArticleStatus, KnowledgeArticle


class KnowledgeRepository:
    def __init__(self, session: AsyncSession):
        self.session = session

    async def list_articles(
        self,
        org_id: str,
        category: Optional[str] = None,
        search_query: Optional[str] = None,
        limit: int = 50,
    ) -> List[KnowledgeArticle]:
        stmt = select(KnowledgeArticle).where(KnowledgeArticle.organization_id == org_id)
        if category:
            stmt = stmt.where(KnowledgeArticle.category == category)
        if search_query:
            term = f"%{search_query}%"
            stmt = stmt.where(KnowledgeArticle.title.ilike(term) | KnowledgeArticle.content.ilike(term))
        stmt = stmt.order_by(desc(KnowledgeArticle.view_count)).limit(limit)
        res = await self.session.execute(stmt)
        return list(res.scalars().all())

    async def get_article_by_id(self, org_id: str, article_id: str) -> Optional[KnowledgeArticle]:
        stmt = select(KnowledgeArticle).where(
            KnowledgeArticle.organization_id == org_id,
            KnowledgeArticle.id == article_id,
        )
        res = await self.session.execute(stmt)
        return res.scalar_one_or_none()

    async def get_article_by_slug(self, org_id: str, slug: str) -> Optional[KnowledgeArticle]:
        stmt = select(KnowledgeArticle).where(
            KnowledgeArticle.organization_id == org_id,
            KnowledgeArticle.slug == slug,
        )
        res = await self.session.execute(stmt)
        return res.scalar_one_or_none()

    async def save_article(self, article: KnowledgeArticle) -> KnowledgeArticle:
        self.session.add(article)
        await self.session.commit()
        await self.session.refresh(article)
        return article

    async def delete_article(self, article: KnowledgeArticle) -> None:
        await self.session.delete(article)
        await self.session.commit()
