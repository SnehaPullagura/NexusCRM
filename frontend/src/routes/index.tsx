import { createBrowserRouter, Navigate } from 'react-router-dom';
import { AppLayout } from '../layouts/AppLayout';
import { DashboardPage } from '../features/dashboard/DashboardPage';
import { LoginPage } from '../features/auth/LoginPage';
import { RegisterPage } from '../features/auth/RegisterPage';
import { ProfilePage } from '../features/profile/ProfilePage';
import { SettingsPage } from '../features/settings/SettingsPage';
import { CustomerListPage } from '../features/customers/CustomerListPage';
import { CustomerDetailPage } from '../features/customers/CustomerDetailPage';
import { ContactListPage } from '../features/contacts/ContactListPage';
import { ActivityFeedPage } from '../features/activities/ActivityFeedPage';
import { LeadListPage } from '../features/leads/LeadListPage';
import { OpportunityListPage } from '../features/opportunities/OpportunityListPage';
import { PipelineSettingsPage } from '../features/pipelines/PipelineSettingsPage';
import { TaskListPage } from '../features/tasks/TaskListPage';
import { CommunicationHubPage } from '../features/communications/CommunicationHubPage';
import { QuoteListPage } from '../features/quotes/QuoteListPage';
import { InvoiceListPage } from '../features/invoices/InvoiceListPage';
import { CustomerJourneyPage } from '../features/journey/CustomerJourneyPage';
import { CalendarPage } from '../features/calendar/CalendarPage';
import { AnalyticsDashboardPage } from '../features/analytics/AnalyticsDashboardPage';
import { AIDecisionHubPage } from '../features/ai/AIDecisionHubPage';
import { CustomerSegmentationPage } from '../features/segmentation/CustomerSegmentationPage';
import { ForecastSimulationStudioPage } from '../features/forecasting/ForecastSimulationStudioPage';
import { CopilotHubPage } from '../features/copilot/CopilotHubPage';
import { AuditLogConsolePage } from '../features/audit/AuditLogConsolePage';
import { CustomFieldsManagerPage } from '../features/custom-fields/CustomFieldsManagerPage';
import { IntegrationsDirectoryPage } from '../features/integrations/IntegrationsDirectoryPage';
import { WorkflowAutomationPage } from '../features/workflows/WorkflowAutomationPage';
import { ContractsManagerPage } from '../features/contracts/ContractsManagerPage';
import { EmailCampaignsPage } from '../features/email-marketing/EmailCampaignsPage';
import { TerritoryManagementPage } from '../features/territories/TerritoryManagementPage';
import { HelpdeskTicketsPage } from '../features/helpdesk/HelpdeskTicketsPage';
import { CPQPricingRulesPage } from '../features/cpq/CPQPricingRulesPage';
import { DocumentsManagerPage } from '../features/documents/DocumentsManagerPage';
import { PartnerPortalPage } from '../features/partner-portal/PartnerPortalPage';
import { DataGovernancePage } from '../features/governance/DataGovernancePage';
import { CustomerAssetsPage } from '../features/assets/CustomerAssetsPage';
import { KnowledgeBasePage } from '../features/knowledge-base/KnowledgeBasePage';
import { RevenueOpsStudioPage } from '../features/revenue-ops/RevenueOpsStudioPage';
import { SalesLeaderboardPage } from '../features/gamification/SalesLeaderboardPage';
import { WebhooksConsolePage } from '../features/webhooks/WebhooksConsolePage';
import { PricebooksCatalogPage } from '../features/pricebooks/PricebooksCatalogPage';
import { CTICallCenterPage } from '../features/telephony/CTICallCenterPage';
import { DeveloperAPIHubPage } from '../features/developer-portal/DeveloperAPIHubPage';
import { LiveWarRoomPage } from '../features/collaboration/LiveWarRoomPage';
import { TerritoryBalancingStudioPage } from '../features/territory-planning/TerritoryBalancingStudioPage';
import { PredictiveIntelligenceStudioPage } from '../features/ai-engine/PredictiveIntelligenceStudioPage';
import { MobileAppPreviewPage } from '../features/mobile-crm/MobileAppPreviewPage';
import { DLPPolicyManagerPage } from '../features/dlp-engine/DLPPolicyManagerPage';
import { WhiteLabelStudioPage } from '../features/white-label/WhiteLabelStudioPage';
import { BuyerIntentRadarPage } from '../features/intent-signals/BuyerIntentRadarPage';
import { IndustryBenchmarkPage } from '../features/benchmark/IndustryBenchmarkPage';
import { DealDeskConsolePage } from '../features/deal-desk/DealDeskConsolePage';
import { SandboxManagerPage } from '../features/sandboxes/SandboxManagerPage';
import { ScimDirectoryPage } from '../features/scim/ScimDirectoryPage';
import { ExecutiveBriefingRoomPage } from '../features/executive-brief/ExecutiveBriefingRoomPage';
import { SOC2EvidenceManagerPage } from '../features/soc2-evidence/SOC2EvidenceManagerPage';
import { PartnerAttributionLedgerPage } from '../features/referrals/PartnerAttributionLedgerPage';
import { ContentHubPage } from '../features/sales-enablement/ContentHubPage';
import { SystemTopologyPage } from '../features/system-topology/SystemTopologyPage';
import { DataRetentionStudioPage } from '../features/data-retention/DataRetentionStudioPage';
import { LiveCallCoachingPage } from '../features/voice-agent/LiveCallCoachingPage';
import { CustomerHealthRadarPage } from '../features/customer-health/CustomerHealthRadarPage';
import { MeetingSummaryPage } from '../features/meeting-summarizer/MeetingSummaryPage';
import { EventStreamStudioPage } from '../features/event-store/EventStreamStudioPage';
import { ERPSyncStudioPage } from '../features/erp-sync/ERPSyncStudioPage';
import { DataManagementPage } from '../features/data-pipeline/DataManagementPage';
import { SearchPage } from '../features/search/SearchPage';
import { ProtectedRoute } from '../features/auth/ProtectedRoute';

export const router = createBrowserRouter([
  // Public Authentication Routes
  {
    path: '/login',
    element: <LoginPage />,
  },
  {
    path: '/register',
    element: <RegisterPage />,
  },

  // Protected Core Application Routes
  {
    path: '/',
    element: (
      <ProtectedRoute>
        <AppLayout />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        element: <DashboardPage />,
      },
      {
        path: 'profile',
        element: <ProfilePage />,
      },
      {
        path: 'settings',
        element: <SettingsPage />,
      },
      {
        path: 'customers',
        element: <CustomerListPage />,
      },
      {
        path: 'customers/:id',
        element: <CustomerDetailPage />,
      },
      {
        path: 'contacts',
        element: <ContactListPage />,
      },
      {
        path: 'activities',
        element: <ActivityFeedPage />,
      },
      {
        path: 'leads',
        element: <LeadListPage />,
      },
      {
        path: 'opportunities',
        element: <OpportunityListPage />,
      },
      {
        path: 'pipelines',
        element: <PipelineSettingsPage />,
      },
      {
        path: 'tasks',
        element: <TaskListPage />,
      },
      {
        path: 'communications',
        element: <CommunicationHubPage />,
      },
      {
        path: 'quotes',
        element: <QuoteListPage />,
      },
      {
        path: 'invoices',
        element: <InvoiceListPage />,
      },
      {
        path: 'calendar',
        element: <CalendarPage />,
      },
      {
        path: 'journey',
        element: <CustomerJourneyPage />,
      },
      {
        path: 'analytics',
        element: <AnalyticsDashboardPage />,
      },
      {
        path: 'ai-insights',
        element: <AIDecisionHubPage />,
      },
      {
        path: 'segmentation',
        element: <CustomerSegmentationPage />,
      },
      {
        path: 'forecast-simulator',
        element: <ForecastSimulationStudioPage />,
      },
      {
        path: 'copilot',
        element: <CopilotHubPage />,
      },
      {
        path: 'search',
        element: <SearchPage />,
      },
      {
        path: 'data-pipeline',
        element: <DataManagementPage />,
      },
      {
        path: 'audit',
        element: <AuditLogConsolePage />,
      },
      {
        path: 'contracts',
        element: <ContractsManagerPage />,
      },
      {
        path: 'workflows',
        element: <WorkflowAutomationPage />,
      },
      {
        path: 'integrations',
        element: <IntegrationsDirectoryPage />,
      },
      {
        path: 'email-campaigns',
        element: <EmailCampaignsPage />,
      },
      {
        path: 'territories',
        element: <TerritoryManagementPage />,
      },
      {
        path: 'helpdesk',
        element: <HelpdeskTicketsPage />,
      },
      {
        path: 'cpq-pricing',
        element: <CPQPricingRulesPage />,
      },
      {
        path: 'documents',
        element: <DocumentsManagerPage />,
      },
      {
        path: 'partners',
        element: <PartnerPortalPage />,
      },
      {
        path: 'governance',
        element: <DataGovernancePage />,
      },
      {
        path: 'assets',
        element: <CustomerAssetsPage />,
      },
      {
        path: 'knowledge',
        element: <KnowledgeBasePage />,
      },
      {
        path: 'revenue-ops',
        element: <RevenueOpsStudioPage />,
      },
      {
        path: 'leaderboard',
        element: <SalesLeaderboardPage />,
      },
      {
        path: 'webhooks',
        element: <WebhooksConsolePage />,
      },
      {
        path: 'pricebooks',
        element: <PricebooksCatalogPage />,
      },
      {
        path: 'telephony',
        element: <CTICallCenterPage />,
      },
      {
        path: 'developer',
        element: <DeveloperAPIHubPage />,
      },
      {
        path: 'war-rooms',
        element: <LiveWarRoomPage />,
      },
      {
        path: 'territory-planning',
        element: <TerritoryBalancingStudioPage />,
      },
      {
        path: 'predictive-ai',
        element: <PredictiveIntelligenceStudioPage />,
      },
      {
        path: 'mobile-preview',
        element: <MobileAppPreviewPage />,
      },
      {
        path: 'dlp-policies',
        element: <DLPPolicyManagerPage />,
      },
      {
        path: 'white-label',
        element: <WhiteLabelStudioPage />,
      },
      {
        path: 'intent-radar',
        element: <BuyerIntentRadarPage />,
      },
      {
        path: 'benchmarks',
        element: <IndustryBenchmarkPage />,
      },
      {
        path: 'deal-desk',
        element: <DealDeskConsolePage />,
      },
      {
        path: 'sandboxes',
        element: <SandboxManagerPage />,
      },
      {
        path: 'scim-directory',
        element: <ScimDirectoryPage />,
      },
      {
        path: 'executive-briefing',
        element: <ExecutiveBriefingRoomPage />,
      },
      {
        path: 'soc2-compliance',
        element: <SOC2EvidenceManagerPage />,
      },
      {
        path: 'partner-attribution',
        element: <PartnerAttributionLedgerPage />,
      },
      {
        path: 'sales-content',
        element: <ContentHubPage />,
      },
      {
        path: 'system-topology',
        element: <SystemTopologyPage />,
      },
      {
        path: 'data-retention',
        element: <DataRetentionStudioPage />,
      },
      {
        path: 'live-call-coaching',
        element: <LiveCallCoachingPage />,
      },
      {
        path: 'customer-health',
        element: <CustomerHealthRadarPage />,
      },
      {
        path: 'meeting-summaries',
        element: <MeetingSummaryPage />,
      },
      {
        path: 'event-stream',
        element: <EventStreamStudioPage />,
      },
      {
        path: 'erp-sync',
        element: <ERPSyncStudioPage />,
      },
      {
        path: 'settings/custom-fields',
        element: <CustomFieldsManagerPage />,
      },
      {
        path: '*',
        element: <Navigate to="/" replace />,
      },
    ],
  },
]);
