import { createBrowserRouter, Navigate } from 'react-router-dom';
import { AppLayout } from '../layouts/AppLayout';
import { DashboardPage } from '../features/dashboard/DashboardPage';
import { LoginPage } from '../features/auth/LoginPage';
import { RegisterPage } from '../features/auth/RegisterPage';
import { ProfilePage } from '../features/profile/ProfilePage';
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
        path: 'leads',
        element: (
          <PhasePlaceholder
            moduleName="Lead Lifecycle & Qualification"
            phaseNumber={6}
            description="Manage inbound leads, automatic scoring, qualification stages, and conversion into customers."
            deliverables={[
              'Lead CRUD and filtering',
              'Automated lead status transitions',
              'Lead conversion into Customer + Contact + Deal',
              'AI Lead scoring readiness',
            ]}
          />
        ),
      },
      {
        path: 'customers',
        element: (
          <PhasePlaceholder
            moduleName="Customer Relationship Directory"
            phaseNumber={4}
            description="Centralized customer account records, segmentations, contact associations, and account 360 views."
            deliverables={[
              'Customer account profile & custom fields',
              'Multi-contact relationships',
              'Health score display',
              'Revenue tracking & history',
            ]}
          />
        ),
      },
      {
        path: 'contacts',
        element: (
          <PhasePlaceholder
            moduleName="Contact Directory"
            phaseNumber={4}
            description="Individual contacts associated with customer accounts, job titles, communication channels, and decision-maker tagging."
            deliverables={[
              'Contact CRUD with customer association',
              'Primary and decision-maker tags',
              'Direct email/phone logging triggers',
            ]}
          />
        ),
      },
      {
        path: 'opportunities',
        element: (
          <PhasePlaceholder
            moduleName="Opportunity Tracking"
            phaseNumber={7}
            description="Track deals, expected revenue values, closing dates, win probabilities, and sales stage progressions."
            deliverables={[
              'Opportunity CRUD with probability calculations',
              'Win/Loss reason tracking',
              'Weighted revenue pipeline estimations',
            ]}
          />
        ),
      },
      {
        path: 'pipelines',
        element: (
          <PhasePlaceholder
            moduleName="Sales Pipelines & Kanban"
            phaseNumber={7}
            description="Configurable multi-pipeline stages with drag-and-drop Kanban view, stage conversion probabilities, and velocity metrics."
            deliverables={[
              'Custom sales pipeline configurations',
              'Interactive Kanban board with deal cards',
              'Drag-and-drop deal stage transitions',
            ]}
          />
        ),
      },
      {
        path: 'activities',
        element: (
          <PhasePlaceholder
            moduleName="Unified Activity Engine"
            phaseNumber={5}
            description="Shared polymorphic activity stream for recording calls, emails, meetings, demos, notes, and status updates."
            deliverables={[
              'Polymorphic activity model & API',
              'Chronological customer activity feed',
              'Activity logging modals and filters',
            ]}
          />
        ),
      },
      {
        path: 'tasks',
        element: (
          <PhasePlaceholder
            moduleName="Tasks & Follow-Ups"
            phaseNumber={8}
            description="Task assignment, due dates, priority matrices, and automatic follow-up reminders linked to customers and deals."
            deliverables={[
              'Task creation, prioritization, and assignment',
              'Overdue task detection and alerts',
              'Follow-up schedule triggers',
            ]}
          />
        ),
      },
      {
        path: 'quotes',
        element: (
          <PhasePlaceholder
            moduleName="Quotes & Pricing"
            phaseNumber={10}
            description="Multi-line item quote generation, discount calculations, tax rules, quote acceptance lifecycle, and PDF generation."
            deliverables={[
              'Product line item selection',
              'Automatic subtotal, tax, and discount calculation',
              'Quote status lifecycle (Draft, Sent, Accepted)',
              'PDF document rendering',
            ]}
          />
        ),
      },
      {
        path: 'invoices',
        element: (
          <PhasePlaceholder
            moduleName="Invoices & Billing"
            phaseNumber={10}
            description="Generate customer invoices from won deals or quotes, track payment statuses, and maintain financial billing records."
            deliverables={[
              'Invoice generation and line-item billing',
              'Payment status tracking',
              'Financial audit logs',
            ]}
          />
        ),
      },
      {
        path: 'calendar',
        element: (
          <PhasePlaceholder
            moduleName="Calendar & Scheduling"
            phaseNumber={12}
            description="Visual calendar views (Day, Week, Month) displaying meetings, tasks, demo schedules, and follow-ups."
            deliverables={[
              'Day, Week, and Month calendar views',
              'Activity and task synchronization',
              'Direct meeting scheduling',
            ]}
          />
        ),
      },
      {
        path: 'journey',
        element: (
          <PhasePlaceholder
            moduleName="Customer Journey Intelligence Engine"
            phaseNumber={11}
            description="Aggregates all customer touchpoints into a unified chronological journey with deterministic health and risk scores."
            deliverables={[
              'Unified journey event stream',
              'Customer health score algorithm',
              'Engagement and purchase intent index',
            ]}
          />
        ),
      },
      {
        path: 'analytics',
        element: (
          <PhasePlaceholder
            moduleName="Revenue Analytics & Reporting"
            phaseNumber={13}
            description="Reusable metric definitions, sales velocity, win-loss ratios, revenue forecasts, and exportable executive reports."
            deliverables={[
              'Reusable metric definitions library',
              'Executive revenue dashboards & charts',
              'Saved reports & CSV/PDF export',
            ]}
          />
        ),
      },
      {
        path: 'ai-insights',
        element: (
          <PhasePlaceholder
            moduleName="AI Decision Support & Intelligence Hub"
            phaseNumber={16}
            description="Embedded scikit-learn models for lead scoring, customer segmentation, churn risk prediction, and next-best actions."
            deliverables={[
              'scikit-learn ML model registry and pipelines',
              'Predictive lead scoring & conversion probability',
              'K-Means customer behavioral segmentation',
              'Next-best-action recommendation engine',
            ]}
          />
        ),
      },
      {
        path: 'search',
        element: (
          <PhasePlaceholder
            moduleName="Unified Search Engine"
            phaseNumber={15}
            description="Full-text cross-entity search spanning Customers, Contacts, Leads, Deals, Quotes, and Activities."
            deliverables={[
              'Unified search API endpoint',
              'Instant search UI modal with keyboard shortcuts',
              'Faceted entity filtering',
            ]}
          />
        ),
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
        path: 'settings',
        element: (
          <PhasePlaceholder
            moduleName="Settings & Multi-Tenant Management"
            phaseNumber={3}
            description="Manage organization settings, user invitations, role-based access permissions, and billing subscriptions."
            deliverables={[
              'Organization profile & branding',
              'User roles & permission matrix (RBAC)',
              'API keys & webhook configurations',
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
