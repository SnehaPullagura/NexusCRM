from datetime import datetime, timezone
import re
from typing import Dict, List, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.exceptions import EntityNotFoundException
from app.core.logging import logger
from app.modules.activities.models import Activity, ActivityType
from app.modules.activities.repository import ActivityRepository
from app.modules.communications.models import (
    CommunicationChannel,
    CommunicationDirection,
    CommunicationMessage,
    MessageStatus,
    MessageTemplate,
)
from app.modules.communications.repository import MessageRepository, TemplateRepository
from app.modules.communications.schemas import (
    CommunicationStatsResponse,
    MessageResponse,
    MessageSendRequest,
    TemplateCreateRequest,
    TemplatePreviewRequest,
    TemplatePreviewResponse,
    TemplateResponse,
    TemplateUpdateRequest,
)
from app.shared.schemas import PaginatedResponse, PaginationParams


class CommunicationService:
    """Service managing omnichannel communications, message templates, and token interpolation."""

    def __init__(self, session: AsyncSession):
        self.session = session
        self.template_repo = TemplateRepository(session)
        self.message_repo = MessageRepository(session)
        self.activity_repo = ActivityRepository(session)

    def _render_template_text(self, text: Optional[str], variables: Dict[str, str]) -> str:
        """Interpolates {{variable_name}} tokens with provided dictionary values."""
        if not text:
            return ""

        def replace_match(match: re.Match) -> str:
            var_name = match.group(1).strip()
            return str(variables.get(var_name, f"{{{{{var_name}}}}}"))

        return re.sub(r"\{\{([a-zA-Z0-9_]+)\}\}", replace_match, text)

    def _extract_variables(self, text: Optional[str]) -> List[str]:
        """Detects unique {{var_name}} variable tokens in template string."""
        if not text:
            return []
        matches = re.findall(r"\{\{([a-zA-Z0-9_]+)\}\}", text)
        return sorted(list(set(matches)))

    async def list_templates(self, organization_id: str) -> List[TemplateResponse]:
        templates = await self.template_repo.seed_default_templates_for_org(organization_id)
        return [TemplateResponse.model_validate(t) for t in templates]

    async def create_template(
        self,
        request: TemplateCreateRequest,
        organization_id: str,
        user_id: str,
    ) -> TemplateResponse:
        template = MessageTemplate(
            organization_id=organization_id,
            name=request.name.strip(),
            channel=request.channel,
            subject=request.subject.strip() if request.subject else None,
            body=request.body.strip(),
            category=request.category.strip(),
            is_active=True,
            created_by_id=user_id,
            updated_by_id=user_id,
        )
        created = await self.template_repo.create(template)
        logger.info(f"Message template created: {created.name} ({created.channel.value})")
        return TemplateResponse.model_validate(created)

    async def preview_template(
        self,
        request: TemplatePreviewRequest,
        organization_id: str,
    ) -> TemplatePreviewResponse:
        subject = request.raw_subject or ""
        body = request.raw_body or ""

        if request.template_id:
            tpl = await self.template_repo.get_by_id_scoped(request.template_id, organization_id)
            if not tpl:
                raise EntityNotFoundException("MessageTemplate", request.template_id)
            subject = tpl.subject or ""
            body = tpl.body

        vars_in_sub = self._extract_variables(subject)
        vars_in_body = self._extract_variables(body)
        all_detected = sorted(list(set(vars_in_sub + vars_in_body)))

        rendered_sub = self._render_template_text(subject, request.variables) if subject else None
        rendered_body = self._render_template_text(body, request.variables)

        return TemplatePreviewResponse(
            rendered_subject=rendered_sub,
            rendered_body=rendered_body,
            detected_variables=all_detected,
        )

    async def send_message(
        self,
        request: MessageSendRequest,
        organization_id: str,
        user_id: str,
        sender_email: str,
    ) -> MessageResponse:
        """Sends / logs an omnichannel communication message and writes to activity engine."""
        msg = CommunicationMessage(
            organization_id=organization_id,
            channel=request.channel,
            direction=CommunicationDirection.OUTBOUND,
            sender=sender_email,
            recipient=request.recipient.strip(),
            subject=request.subject,
            body=request.body,
            status=MessageStatus.SENT,
            thread_id=request.thread_id,
            sent_at=datetime.now(timezone.utc),
            template_id=request.template_id,
            customer_id=request.customer_id,
            contact_id=request.contact_id,
            opportunity_id=request.opportunity_id,
            lead_id=request.lead_id,
            created_by_id=user_id,
            updated_by_id=user_id,
        )
        created = await self.message_repo.create(msg)

        # Log touchpoint in Unified Activity Engine
        act_type = ActivityType.EMAIL if request.channel == CommunicationChannel.EMAIL else ActivityType.NOTE
        activity = Activity(
            organization_id=organization_id,
            activity_type=act_type,
            title=f"Sent {request.channel.value}: {request.subject or request.recipient}",
            description=request.body,
            performed_by_id=user_id,
            customer_id=request.customer_id,
            contact_id=request.contact_id,
            opportunity_id=request.opportunity_id,
        )
        await self.activity_repo.create(activity)
        logger.info(f"Message logged via {request.channel.value} to {request.recipient}")

        return MessageResponse.model_validate(created)

    async def list_messages(
        self,
        params: PaginationParams,
        organization_id: str,
        channel: Optional[CommunicationChannel] = None,
        direction: Optional[CommunicationDirection] = None,
        customer_id: Optional[str] = None,
        contact_id: Optional[str] = None,
        opportunity_id: Optional[str] = None,
    ) -> PaginatedResponse[MessageResponse]:
        items, total = await self.message_repo.list_messages_filtered(
            params=params,
            organization_id=organization_id,
            channel=channel,
            direction=direction,
            customer_id=customer_id,
            contact_id=contact_id,
            opportunity_id=opportunity_id,
        )
        data = [MessageResponse.model_validate(m) for m in items]
        return PaginatedResponse.create(items=data, total=total, params=params)

    async def get_stats(self, organization_id: str) -> CommunicationStatsResponse:
        stats = await self.message_repo.get_stats(organization_id)
        return CommunicationStatsResponse(**stats)
