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
import { DataManagementPage } from '../features/data-pipeline/DataManagementPage';
import { SearchPage } from '../features/search/SearchPage';
import { ProtectedRoute } from '../features/auth/ProtectedRoute';
import { PhasePlaceholder } from '../features/placeholder/PhasePlaceholder';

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
        element: (
          <PhasePlaceholder
            moduleName="Audit Logging & Security"
            phaseNumber={20}
            description="Immutable audit trail of all data modifications, permission reviews, rate limiting, and security compliance."
            deliverables={[
              'Immutable audit log repository',
              'Field-level change diff tracking',
              'Rate limiting and security headers',
            ]}
          />
        ),
      },
      {
        path: '*',
        element: <Navigate to="/" replace />,
      },
    ],
  },
]);
