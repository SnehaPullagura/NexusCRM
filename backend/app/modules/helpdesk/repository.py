from typing import List, Optional
from sqlalchemy import desc, select
from sqlalchemy.ext.asyncio import AsyncSession
from app.modules.helpdesk.models import HelpdeskTicket, TicketComment, TicketStatus


class HelpdeskRepository:
    def __init__(self, session: AsyncSession):
        self.session = session

    async def list_tickets(
        self,
        org_id: str,
        customer_id: Optional[str] = None,
        status: Optional[TicketStatus] = None,
        limit: int = 50,
    ) -> List[HelpdeskTicket]:
        stmt = select(HelpdeskTicket).where(HelpdeskTicket.organization_id == org_id)
        if customer_id:
            stmt = stmt.where(HelpdeskTicket.customer_id == customer_id)
        if status:
            stmt = stmt.where(HelpdeskTicket.status == status)
        stmt = stmt.order_by(desc(HelpdeskTicket.created_at)).limit(limit)
        res = await self.session.execute(stmt)
        return list(res.scalars().all())

    async def get_ticket_by_id(self, org_id: str, ticket_id: str) -> Optional[HelpdeskTicket]:
        stmt = select(HelpdeskTicket).where(
            HelpdeskTicket.organization_id == org_id,
            HelpdeskTicket.id == ticket_id,
        )
        res = await self.session.execute(stmt)
        return res.scalar_one_or_none()

    async def save_ticket(self, ticket: HelpdeskTicket) -> HelpdeskTicket:
        self.session.add(ticket)
        await self.session.commit()
        await self.session.refresh(ticket)
        return ticket

    async def delete_ticket(self, ticket: HelpdeskTicket) -> None:
        await self.session.delete(ticket)
        await self.session.commit()

    async def add_comment(self, comment: TicketComment) -> TicketComment:
        self.session.add(comment)
        await self.session.commit()
        await self.session.refresh(comment)
        return comment

    async def list_comments(self, ticket_id: str) -> List[TicketComment]:
        stmt = select(TicketComment).where(TicketComment.ticket_id == ticket_id).order_by(TicketComment.created_at)
        res = await self.session.execute(stmt)
        return list(res.scalars().all())
