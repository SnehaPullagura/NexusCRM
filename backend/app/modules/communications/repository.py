from typing import Optional, Sequence, Tuple
from sqlalchemy import case, func, or_, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload
from app.modules.communications.models import (
    CommunicationChannel,
    CommunicationDirection,
    CommunicationMessage,
    MessageTemplate,
)
from app.shared.pagination import paginate_query
from app.shared.repository import BaseRepository
from app.shared.schemas import PaginationParams, SortOrder

DEFAULT_TEMPLATES = [
    {
        "name": "Inbound Lead Follow-up",
        "channel": CommunicationChannel.EMAIL,
        "category": "Sales",
        "subject": "Thank you for reaching out to {{company_name}}, {{first_name}}!",
        "body": "Hi {{first_name}},\n\nThank you for reaching out! We received your inquiry regarding {{topic}} and would love to learn more about your goals at {{company_name}}.\n\nWhen would be a convenient time for a brief 15-minute introductory call this week?\n\nBest regards,\n{{sender_name}}",
    },
    {
        "name": "Meeting Confirmation & Agenda",
        "channel": CommunicationChannel.EMAIL,
        "category": "Scheduling",
        "subject": "Confirmed: {{company_name}} & NexusCRM Discussion — {{meeting_date}}",
        "body": "Hi {{first_name}},\n\nLooking forward to our upcoming meeting on {{meeting_date}} at {{meeting_time}}.\n\nAgenda:\n1. Overview of your current revenue operations\n2. NexusCRM Platform Architecture & Capabilities\n3. Q&A and next milestones\n\nSee you soon!\n{{sender_name}}",
    },
    {
        "name": "Quick SMS Follow-up",
        "channel": CommunicationChannel.SMS,
        "category": "Outreach",
        "subject": None,
        "body": "Hi {{first_name}}, following up on our chat earlier. Let me know if you have any questions before our demo! - {{sender_name}}",
    },
    {
        "name": "Proposal & Pricing Check-in",
        "channel": CommunicationChannel.EMAIL,
        "category": "Deals",
        "subject": "Reviewing your proposal for {{deal_title}}",
        "body": "Hi {{first_name}},\n\nI wanted to check in regarding the proposal we sent over for {{deal_title}} (Estimated Value: ${{deal_amount}}).\n\nDo you or your leadership team have any questions on the commercial terms or implementation roadmap?\n\nBest,\n{{sender_name}}",
    },
]


class TemplateRepository(BaseRepository[MessageTemplate]):
    def __init__(self, session: AsyncSession):
        super().__init__(MessageTemplate, session)

    async def list_by_org(self, organization_id: str) -> Sequence[MessageTemplate]:
        query = (
            select(MessageTemplate)
            .where(
                MessageTemplate.organization_id == organization_id,
                MessageTemplate.is_active == True,
            )
            .order_by(MessageTemplate.category.asc(), MessageTemplate.name.asc())
        )
        res = await self.session.execute(query)
        return res.scalars().all()

    async def seed_default_templates_for_org(self, organization_id: str) -> Sequence[MessageTemplate]:
        existing = await self.list_by_org(organization_id)
        if existing:
            return existing

        for tpl in DEFAULT_TEMPLATES:
            template = MessageTemplate(
                organization_id=organization_id,
                name=tpl["name"],
                channel=tpl["channel"],
                category=tpl["category"],
                subject=tpl["subject"],
                body=tpl["body"],
                is_active=True,
            )
            self.session.add(template)
        await self.session.flush()

        return await self.list_by_org(organization_id)


class MessageRepository(BaseRepository[CommunicationMessage]):
    def __init__(self, session: AsyncSession):
        super().__init__(CommunicationMessage, session)

    async def list_messages_filtered(
        self,
        params: PaginationParams,
        organization_id: str,
        channel: Optional[CommunicationChannel] = None,
        direction: Optional[CommunicationDirection] = None,
        customer_id: Optional[str] = None,
        contact_id: Optional[str] = None,
        opportunity_id: Optional[str] = None,
    ) -> Tuple[Sequence[CommunicationMessage], int]:
        query = select(CommunicationMessage).options(
            selectinload(CommunicationMessage.customer),
            selectinload(CommunicationMessage.contact),
            selectinload(CommunicationMessage.template),
        )
        query = self._apply_tenant_filter(query, organization_id)

        if channel:
            query = query.where(CommunicationMessage.channel == channel)
        if direction:
            query = query.where(CommunicationMessage.direction == direction)
        if customer_id:
            query = query.where(CommunicationMessage.customer_id == customer_id)
        if contact_id:
            query = query.where(CommunicationMessage.contact_id == contact_id)
        if opportunity_id:
            query = query.where(CommunicationMessage.opportunity_id == opportunity_id)

        if params.search:
            s = f"%{params.search.strip()}%"
            query = query.where(
                or_(
                    CommunicationMessage.recipient.ilike(s),
                    CommunicationMessage.sender.ilike(s),
                    CommunicationMessage.subject.ilike(s),
                    CommunicationMessage.body.ilike(s),
                )
            )

        query = query.order_by(CommunicationMessage.sent_at.desc())
        return await paginate_query(self.session, query, params)

    async def get_stats(self, organization_id: str) -> dict:
        query = (
            select(
                func.count(CommunicationMessage.id).label("total"),
                func.sum(case((CommunicationMessage.channel == CommunicationChannel.EMAIL, 1), else_=0)).label("email"),
                func.sum(case((CommunicationMessage.channel == CommunicationChannel.SMS, 1), else_=0)).label("sms"),
                func.sum(case((CommunicationMessage.channel == CommunicationChannel.WHATSAPP, 1), else_=0)).label("wa"),
                func.sum(case((CommunicationMessage.channel == CommunicationChannel.PHONE_CALL, 1), else_=0)).label("call"),
                func.sum(case((CommunicationMessage.direction == CommunicationDirection.INBOUND, 1), else_=0)).label("inbound"),
                func.sum(case((CommunicationMessage.direction == CommunicationDirection.OUTBOUND, 1), else_=0)).label("outbound"),
            )
            .where(CommunicationMessage.organization_id == organization_id)
        )
        res = await self.session.execute(query)
        row = res.one()

        return {
            "total_messages": row.total or 0,
            "email_count": int(row.email or 0),
            "sms_count": int(row.sms or 0),
            "whatsapp_count": int(row.wa or 0),
            "call_count": int(row.call or 0),
            "inbound_count": int(row.inbound or 0),
            "outbound_count": int(row.outbound or 0),
        }
