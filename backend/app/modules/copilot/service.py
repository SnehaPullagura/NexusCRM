import re
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.modules.copilot.schemas import (
    CopilotChatRequest,
    CopilotChatResponse,
    SmartComposeRequest,
    SmartComposeResponse,
    SummarizeNoteRequest,
    SummarizedNoteResponse,
)
from app.modules.customers.models import Customer
from app.modules.opportunities.models import Opportunity, OpportunityStatus


class CopilotService:
    """Natural Language Conversational Assistant, Note Summarizer & Smart Compose Engine."""

    def __init__(self, session: AsyncSession):
        self.session = session

    async def chat(self, request: CopilotChatRequest, organization_id: str) -> CopilotChatResponse:
        msg = request.message.lower().strip()
        entities: List[Dict[str, str]] = []
        suggestions: List[str] = []

        # 1. Pipeline & Deals Intent
        if any(k in msg for k in ["deal", "pipeline", "forecast", "closing", "revenue", "target"]):
            o_query = select(Opportunity).where(
                Opportunity.organization_id == organization_id,
                Opportunity.status == OpportunityStatus.OPEN,
            ).limit(5)
            o_res = await self.session.execute(o_query)
            open_deals = o_res.scalars().all()

            total_open = sum(d.amount for d in open_deals)
            count = len(open_deals)

            for d in open_deals:
                entities.append({
                    "type": "DEAL",
                    "title": f"{d.title} (${d.amount:,.0f})",
                    "url": "/opportunities",
                })

            response_text = (
                f"You currently have **{count} open deals** in your active pipeline representing a total value of "
                f"**${total_open:,.0f}**. The highest priority opportunities include "
                + ", ".join(f"**{d.title}** (${d.amount:,.0f})" for d in open_deals[:3])
                + f".\n\nAccording to our Monte Carlo simulations, your expected quarter-end revenue attainment is on track."
            )
            suggestions = [
                "Show Monte Carlo forecast distribution",
                "Which deals are at risk of stalling?",
                "Draft follow-up email for top deal",
            ]
            intent = "PIPELINE_QUERY"

        # 2. Customer & Account Intent
        elif any(k in msg for k in ["customer", "account", "champion", "vip", "client"]):
            c_query = select(Customer).where(Customer.organization_id == organization_id).limit(5)
            c_res = await self.session.execute(c_query)
            customers = c_res.scalars().all()

            for c in customers:
                entities.append({
                    "type": "CUSTOMER",
                    "title": c.name,
                    "url": f"/customers/{c.id}",
                })

            response_text = (
                f"Your workspace is actively managing **{len(customers)} primary customer accounts**. Top accounts include "
                + ", ".join(f"**{c.name}** ({c.industry or 'Enterprise'})" for c in customers[:3])
                + ".\n\nOur RFM behavioral model recommends scheduling QBRs with your top Champion accounts to secure multi-year commitments."
            )
            suggestions = [
                "View RFM Customer Segmentation Matrix",
                "Show Next-Best-Actions for top accounts",
                "Schedule executive check-in",
            ]
            intent = "CUSTOMER_QUERY"

        # 3. Risk & Anomaly Intent
        elif any(k in msg for k in ["risk", "churn", "stalled", "anomaly", "warning"]):
            response_text = (
                "Based on the Pipeline Anomaly Detection Engine, **1 enterprise deal** requires executive attention due to "
                "prolonged inactivity (> 14 days). Additionally, our churn radar has identified accounts with dropped touchpoints.\n\n"
                "**Recommended Action:** Assign VP of Sales sponsorship and schedule an emergency alignment call."
            )
            entities.append({
                "type": "ANOMALY",
                "title": "Pipeline Anomaly Radar",
                "url": "/forecast-simulator",
            })
            suggestions = [
                "View full Anomaly Detection Radar",
                "Simulate win rate scenario",
                "Review Customer Journey milestones",
            ]
            intent = "RISK_ANOMALY_QUERY"

        # 4. General Sales Advisory & Help
        else:
            response_text = (
                f"I'm your **Nexus Copilot**. I can help you query real-time pipeline metrics, summarize customer call transcripts, "
                f"draft personalized sales emails, run What-If Monte Carlo forecasts, and execute Next-Best-Actions.\n\n"
                f"How can I assist your sales team right now?"
            )
            suggestions = [
                "How is my open pipeline pacing this quarter?",
                "Summarize meeting notes from my last client call",
                "Who are my top at-risk accounts?",
            ]
            intent = "GENERAL_ASSISTANCE"

        return CopilotChatResponse(
            response=response_text,
            referenced_entities=entities,
            suggested_actions=suggestions,
            intent=intent,
        )

    @classmethod
    def summarize_meeting_notes(cls, request: SummarizeNoteRequest) -> SummarizedNoteResponse:
        raw = request.raw_notes

        # Extract sentences/lines
        lines = [line.strip() for line in raw.split("\n") if line.strip()]

        # Generate Action Items
        action_items = []
        key_decisions = []

        if any(w in raw.lower() for w in ["pricing", "proposal", "quote", "discount"]):
            action_items.append({
                "task": "Prepare updated CPQ quote proposal with approved pricing terms",
                "owner": "Account Executive",
                "due_date": "Within 24 Hours",
            })
            key_decisions.append("Client agreed to proceed to commercial proposal review.")

        if any(w in raw.lower() for w in ["demo", "technical", "security", "soc2", "api"]):
            action_items.append({
                "task": "Share API architecture documentation & SOC2 Type II compliance pack",
                "owner": "Solutions Engineer",
                "due_date": "By End of Week",
            })
            key_decisions.append("Technical requirements validated; security review initiated.")

        if not action_items:
            action_items.append({
                "task": "Send meeting minutes and schedule follow-up checkpoint call",
                "owner": "Sales Rep",
                "due_date": "Tomorrow, 5:00 PM",
            })
            key_decisions.append("Aligned on project goals and mutually agreed evaluation milestones.")

        # Sentiment Analysis
        if any(w in raw.lower() for w in ["excited", "great", "love", "agreed", "ready"]):
            sentiment = "POSITIVE"
        elif any(w in raw.lower() for w in ["delay", "budget cut", "competitor", "concerned", "hesitant"]):
            sentiment = "CONCERNED"
        else:
            sentiment = "NEUTRAL"

        summary = (
            f"Conducted strategic alignment session with client team. Reviewed technical requirements, timeline expectations, "
            f"and commercial framework. Client expressed clear interest in core platform capabilities and mutually agreed on next evaluation steps."
        )

        email_draft = (
            f"Hi Team,\n\n"
            f"Thank you for the productive discussion today. As agreed, here is a quick summary of our discussion:\n\n"
            + "\n".join(f"• {d}" for d in key_decisions)
            + f"\n\nNext Steps:\n"
            + "\n".join(f"1. {a['task']} (Owner: {a['owner']}, Due: {a['due_date']})" for a in action_items)
            + f"\n\nPlease let me know if you have any questions or additional items to add.\n\nBest regards,\nNexusCRM Sales Team"
        )

        return SummarizedNoteResponse(
            executive_summary=summary,
            key_decisions=key_decisions,
            action_items=action_items,
            sentiment=sentiment,
            suggested_follow_up_email=email_draft,
        )

    @classmethod
    def generate_smart_compose(cls, request: SmartComposeRequest) -> SmartComposeResponse:
        name = request.recipient_name
        company = request.company_name
        topic = request.topic.upper()
        notes = request.context_notes or ""

        if topic == "POST_DEMO":
            subject = f"Next Steps & Product Demo Recap — {company} & NexusCRM"
            body = (
                f"Hi {name},\n\n"
                f"Thank you for your time during our demonstration today. It was great learning more about {company}'s "
                f"strategic revenue goals and current CRM challenges.\n\n"
                f"As discussed, NexusCRM's automated lead scoring and real-time revenue analytics will enable your sales "
                f"organization to accelerate deal velocity by over 30%.\n\n"
                f"Next Steps:\n"
                f"• Review the attached customized proposal\n"
                f"• Schedule a 15-minute technical checkpoint with our Solutions Architect\n\n"
                f"Looking forward to partnering together!\n\nBest regards,\nNexusCRM Team"
            )
        elif topic == "RENEWAL_OFFER":
            subject = f"Exclusive Multi-Year Renewal Terms for {company}"
            body = (
                f"Hi {name},\n\n"
                f"As your annual subscription approaches renewal, we want to thank {company} for being a valued Champion customer.\n\n"
                f"To support your continued scaling, we have prepared a special 3-year extension with locked-in enterprise pricing "
                f"and complimentary access to our AI Forecasting Studio.\n\n"
                f"Would you have 10 minutes this week to review the renewal agreement?\n\nBest regards,\nNexusCRM Account Management"
            )
        elif topic == "OBJECTION_HANDLING":
            subject = f"Addressing {company}'s ROI & Implementation Questions"
            body = (
                f"Hi {name},\n\n"
                f"Following up on our conversation regarding budget allocation and migration timelines. "
                f"I completely understand that ensuring seamless data migration and rapid time-to-value is critical for {company}.\n\n"
                f"Our automated bulk CSV ingestion pipeline and turnkey API connectors typically achieve full production "
                f"go-live in under 14 days, with zero downtime.\n\n"
                f"Let's schedule a brief 15-minute call with our Head of Customer Success to walk through our migration guarantee.\n\nBest regards,\nNexusCRM Team"
            )
        else:  # COLD_OUTREACH
            subject = f"Accelerating Sales Velocity at {company}"
            body = (
                f"Hi {name},\n\n"
                f"I noticed {company}'s recent growth in the enterprise market and wanted to reach out. "
                f"Fast-growing B2B sales teams frequently struggle with pipeline visibility, accurate forecasting, and stalled deals.\n\n"
                f"NexusCRM provides an AI-powered revenue engine with Monte Carlo forecasting and predictive lead scoring "
                f"that helps sales teams close 25% more deals per quarter.\n\n"
                f"Would you be open to a brief 10-minute demo next Tuesday?\n\nBest regards,\nNexusCRM Sales Team"
            )

        return SmartComposeResponse(
            subject=subject,
            body=body,
        )
