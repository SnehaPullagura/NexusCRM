from datetime import datetime
from typing import Any, Dict, List, Optional
from pydantic import BaseModel, ConfigDict, Field
from app.modules.knowledge_base.models import ArticleStatus


class KnowledgeArticleCreate(BaseModel):
    title: str = Field(..., max_length=255)
    content: str
    category: str = "Product Guide"
    tags: List[str] = Field(default_factory=list)
    status: ArticleStatus = ArticleStatus.PUBLISHED


class KnowledgeArticleUpdate(BaseModel):
    title: Optional[str] = None
    content: Optional[str] = None
    category: Optional[str] = None
    tags: Optional[List[str]] = None
    status: Optional[ArticleStatus] = None


class KnowledgeArticleResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    organization_id: str
    slug: str
    title: str
    content: str
    category: str
    tags: List[str]
    status: ArticleStatus
    view_count: int
    helpful_yes: int
    helpful_no: int
    author_id: Optional[str] = None
    created_at: datetime
    updated_at: datetime


class ArticleFeedbackRequest(BaseModel):
    is_helpful: bool
