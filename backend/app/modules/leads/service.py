from dataclasses import dataclass
from datetime import datetime, timezone
from typing import Optional
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.exceptions import EntityNotFoundException, ValidationException
from app.core.logging import logger
from app.modules.contacts.models import Contact
from app.modules.contacts.repository import ContactRepository
from app.modules.customers.models import Customer, CustomerStatus, CustomerTier
from app.modules.customers.repository import CustomerRepository
from app.modules.leads.models import Lead, LeadPriority, LeadSource, LeadStatus
from app.modules.leads.repository import LeadRepository
from app.modules.leads.schemas import (
    LeadConvertRequest,
    LeadConvertResponse,
    LeadCreateRequest,
    LeadDetailResponse,
    LeadResponse,
    LeadStatsResponse,
    LeadUpdateRequest,
)
from app.modules.opportunities.models import Opportunity, OpportunityStatus
from app.modules.opportunities.repository import OpportunityRepository
from app.modules.pipelines.repository import PipelineRepository
from app.shared.events import DomainEvent, EventDispatcher
from app.shared.schemas import PaginatedResponse, PaginationParams


@dataclass
class LeadCreatedEvent(DomainEvent):
    lead_id: str = ""
    company_name: str = ""
    organization_id: str = ""
    score: int = 50


@dataclass
class LeadConvertedEvent(DomainEvent):
    lead_id: str = ""
    customer_id: str = ""
    contact_id: str = ""
    opportunity_id: Optional[str] = None
    organization_id: str = ""


class LeadService:
    """Service managing sales leads, qualification scoring, and 1-click conversion."""

    def __init__(self, session: AsyncSession):
        self.session = session
        self.repo = LeadRepository(session)
        self.customer_repo = CustomerRepository(session)
        self.contact_repo = ContactRepository(session)
        self.pipeline_repo = PipelineRepository(session)
        self.opportunity_repo = OpportunityRepository(session)

    def _calculate_heuristic_score(
        self,
        source: LeadSource,
        priority: LeadPriority,
        budget: float,
        industry: Optional[str],
        phone: Optional[str],
    ) -> int:
        """Calculates deterministic initial lead score (0-100)."""
        score = 35

        # Priority weights
        if priority == LeadPriority.URGENT:
            score += 30
        elif priority == LeadPriority.HIGH:
            score += 20
        elif priority == LeadPriority.MEDIUM:
            score += 10

        # Budget weights
        if budget >= 100000:
            score += 25
        elif budget >= 25000:
            score += 15
        elif budget > 0:
            score += 5

        # Source attribution weights
        if source in (LeadSource.REFERRAL, LeadSource.PARTNER):
            score += 20
        elif source == LeadSource.WEBSITE:
            score += 10
        elif source == LeadSource.ORGANIC_SEARCH:
            score += 10

        # Profile completeness
        if industry:
            score += 5
        if phone:
            score += 5

        return min(max(score, 15), 98)

    async def create_lead(
        self,
        request: LeadCreateRequest,
        organization_id: str,
        user_id: str,
    ) -> LeadResponse:
        score = self._calculate_heuristic_score(
            source=request.source,
            priority=request.priority,
            budget=request.estimated_budget,
            industry=request.industry,
            phone=request.phone,
        )

        lead = Lead(
            organization_id=organization_id,
            first_name=request.first_name.strip(),
            last_name=request.last_name.strip(),
            email=request.email.lower().strip(),
            phone=request.phone,
            company_name=request.company_name.strip(),
            job_title=request.job_title,
            status=request.status,
            source=request.source,
            priority=request.priority,
            score=score,
            estimated_budget=request.estimated_budget,
            industry=request.industry,
            city=request.city,
            country=request.country,
            notes=request.notes,
            assigned_to_id=request.assigned_to_id or user_id,
            created_by_id=user_id,
            updated_by_id=user_id,
        )
        created = await self.repo.create(lead)
        logger.info(f"Lead created: {created.full_name} from {created.company_name} (Score: {score})")

        EventDispatcher.dispatch_background(
            LeadCreatedEvent(
                lead_id=created.id,
                company_name=created.company_name,
                organization_id=organization_id,
                score=score,
            )
        )
        return LeadResponse.model_validate(created)

    async def get_lead(self, lead_id: str, organization_id: str) -> LeadDetailResponse:
        lead = await self.repo.get_by_id_scoped(lead_id, organization_id)
        if not lead:
            raise EntityNotFoundException("Lead", lead_id)
        return LeadDetailResponse.model_validate(lead)

    async def update_lead(
        self,
        lead_id: str,
        request: LeadUpdateRequest,
        organization_id: str,
        user_id: str,
    ) -> LeadResponse:
        lead = await self.repo.get_by_id_scoped(lead_id, organization_id)
        if not lead:
            raise EntityNotFoundException("Lead", lead_id)

        update_data = request.model_dump(exclude_unset=True)
        update_data["updated_by_id"] = user_id

        updated = await self.repo.update(lead, update_data)
        logger.info(f"Lead updated: {updated.full_name} ({updated.id})")
        return LeadResponse.model_validate(updated)

    async def convert_lead(
        self,
        lead_id: str,
        request: LeadConvertRequest,
        organization_id: str,
        user_id: str,
    ) -> LeadConvertResponse:
        """1-Click atomic conversion: Lead -> Customer + Contact + Opportunity."""
        lead = await self.repo.get_by_id_scoped(lead_id, organization_id)
        if not lead:
            raise EntityNotFoundException("Lead", lead_id)

        if lead.status == LeadStatus.CONVERTED:
            raise ValidationException("Lead is already converted.")

        # 1. Create Customer Account
        customer = Customer(
            organization_id=organization_id,
            name=lead.company_name,
            industry=lead.industry,
            tier=CustomerTier.ENTERPRISE if lead.estimated_budget >= 100000 else CustomerTier.TIER_2,
            status=CustomerStatus.PROSPECT,
            phone=lead.phone,
            email=lead.email,
            annual_revenue=lead.estimated_budget,
            city=lead.city,
            country=lead.country,
            health_score=75,
            churn_risk_score=15,
            notes=f"Converted from Lead #{lead.id}. {lead.notes or ''}",
            created_by_id=user_id,
            updated_by_id=user_id,
        )
        created_customer = await self.customer_repo.create(customer)

        # 2. Create Primary Contact
        contact = Contact(
            organization_id=organization_id,
            customer_id=created_customer.id,
            first_name=lead.first_name,
            last_name=lead.last_name,
            email=lead.email,
            phone=lead.phone,
            job_title=lead.job_title,
            is_primary=True,
            is_decision_maker=True,
            notes="Converted primary point of contact from lead.",
            created_by_id=user_id,
            updated_by_id=user_id,
        )
        created_contact = await self.contact_repo.create(contact)

        # 3. Create Opportunity Deal
        created_opp = None
        pipelines = await self.pipeline_repo.seed_default_pipelines_for_org(organization_id)
        target_pipeline = None
        if request.pipeline_id:
            target_pipeline = next((p for p in pipelines if p.id == request.pipeline_id), pipelines[0])
        else:
            target_pipeline = next((p for p in pipelines if p.is_default), pipelines[0])

        if target_pipeline and target_pipeline.stages:
            first_stage = target_pipeline.stages[0]
            opp_title = request.opportunity_title or f"{lead.company_name} — Initial Engagement"
            opp_amount = request.opportunity_amount if request.opportunity_amount is not None else lead.estimated_budget

            opportunity = Opportunity(
                organization_id=organization_id,
                title=opp_title,
                customer_id=created_customer.id,
                pipeline_id=target_pipeline.id,
                stage_id=first_stage.id,
                primary_contact_id=created_contact.id,
                assigned_to_id=lead.assigned_to_id or user_id,
                amount=opp_amount,
                win_probability=first_stage.win_probability,
                expected_close_date=request.expected_close_date,
                status=OpportunityStatus.OPEN,
                notes=f"Created via 1-click lead conversion from {lead.full_name}",
                created_by_id=user_id,
                updated_by_id=user_id,
            )
            created_opp = await self.opportunity_repo.create(opportunity)

        # 4. Mark Lead CONVERTED and link records
        lead.status = LeadStatus.CONVERTED
        lead.converted_customer_id = created_customer.id
        lead.converted_contact_id = created_contact.id
        lead.converted_opportunity_id = created_opp.id if created_opp else None
        lead.converted_at = datetime.now(timezone.utc)
        await self.session.flush()

        logger.info(f"Lead {lead.id} converted successfully to Customer {created_customer.id}")

        EventDispatcher.dispatch_background(
            LeadConvertedEvent(
                lead_id=lead.id,
                customer_id=created_customer.id,
                contact_id=created_contact.id,
                opportunity_id=created_opp.id if created_opp else None,
                organization_id=organization_id,
            )
        )

        return LeadConvertResponse(
            lead_id=lead.id,
            customer_id=created_customer.id,
            customer_name=created_customer.name,
            contact_id=created_contact.id,
            contact_name=created_contact.full_name,
            opportunity_id=created_opp.id if created_opp else None,
            opportunity_title=created_opp.title if created_opp else None,
        )

    async def list_leads(
        self,
        params: PaginationParams,
        organization_id: str,
        status: Optional[LeadStatus] = None,
        source: Optional[LeadSource] = None,
        priority: Optional[LeadPriority] = None,
        assigned_to_id: Optional[str] = None,
    ) -> PaginatedResponse[LeadResponse]:
        items, total = await self.repo.list_leads_filtered(
            params=params,
            organization_id=organization_id,
            status=status,
            source=source,
            priority=priority,
            assigned_to_id=assigned_to_id,
        )
        data = [LeadResponse.model_validate(l) for l in items]
        return PaginatedResponse.create(items=data, total=total, params=params)

    async def get_stats(self, organization_id: str) -> LeadStatsResponse:
        stats = await self.repo.get_lead_stats(organization_id)
        return LeadStatsResponse(**stats)

    async def delete_lead(self, lead_id: str, organization_id: str) -> None:
        lead = await self.repo.get_by_id_scoped(lead_id, organization_id)
        if not lead:
            raise EntityNotFoundException("Lead", lead_id)
        await self.repo.delete(lead)
        logger.info(f"Lead deleted: {lead.full_name} ({lead.id})")
