from typing import List, Optional
from sqlalchemy import desc, select
from sqlalchemy.ext.asyncio import AsyncSession
from app.modules.documents.models import DocumentTemplate, GeneratedDocument


class DocumentRepository:
    def __init__(self, session: AsyncSession):
        self.session = session

    async def list_templates(self, org_id: str) -> List[DocumentTemplate]:
        stmt = select(DocumentTemplate).where(DocumentTemplate.organization_id == org_id).order_by(DocumentTemplate.name)
        res = await self.session.execute(stmt)
        return list(res.scalars().all())

    async def get_template_by_id(self, org_id: str, template_id: str) -> Optional[DocumentTemplate]:
        stmt = select(DocumentTemplate).where(
            DocumentTemplate.organization_id == org_id,
            DocumentTemplate.id == template_id,
        )
        res = await self.session.execute(stmt)
        return res.scalar_one_or_none()

    async def save_template(self, template: DocumentTemplate) -> DocumentTemplate:
        self.session.add(template)
        await self.session.commit()
        await self.session.refresh(template)
        return template

    async def delete_template(self, template: DocumentTemplate) -> None:
        await self.session.delete(template)
        await self.session.commit()

    async def save_document(self, doc: GeneratedDocument) -> GeneratedDocument:
        self.session.add(doc)
        await self.session.commit()
        await self.session.refresh(doc)
        return doc

    async def list_documents(self, org_id: str, limit: int = 50) -> List[GeneratedDocument]:
        stmt = select(GeneratedDocument).where(GeneratedDocument.organization_id == org_id).order_by(desc(GeneratedDocument.created_at)).limit(limit)
        res = await self.session.execute(stmt)
        return list(res.scalars().all())

    async def get_document_by_id(self, org_id: str, doc_id: str) -> Optional[GeneratedDocument]:
        stmt = select(GeneratedDocument).where(
            GeneratedDocument.organization_id == org_id,
            GeneratedDocument.id == doc_id,
        )
        res = await self.session.execute(stmt)
        return res.scalar_one_or_none()
