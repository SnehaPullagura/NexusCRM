import React, { useState, useRef, useEffect } from 'react';
import { Link, useLocation, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  UserCheck,
  Building2,
  TrendingUp,
  GitPullRequest,
  Activity,
  CheckSquare,
  MessageSquare,
  FileText,
  CreditCard,
  Calendar,
  BarChart3,
  Search,
  Sparkles,
  Brain,
  LineChart,
  Bot,
  Sliders,
  Settings,
  ShieldCheck,
  Database,
  Globe,
  Mail,
  LifeBuoy,
  Tag,
  FileCode,
  Handshake,
  BookOpen,
  Trophy,
  Key,
  Webhook,
  Book,
  PhoneCall,
  Code,
  Compass,
  Smartphone,
  ShieldAlert,
  Palette,
  Radar,
  Scale,
  FileCheck,
  Box,
  Users2,
  Presentation,
  GitFork,
  Network,
  Archive,
  Mic,
  HeartPulse,
  History,
  Landmark,
  Menu,
  X,
  Server,
  Layers,
  LogOut,
  User as UserIcon,
  ChevronDown,
  Plus,
  Check,
} from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { api } from '../services/apiClient';
import { HealthStatus } from '../types/api';
import { useAuth } from '../features/auth/AuthContext';
import { useOrganization } from '../features/organizations/OrganizationContext';
import { CreateOrganizationModal } from '../features/organizations/CreateOrganizationModal';
import { NotificationBellDropdown } from '../features/notifications/NotificationBellDropdown';
import { CommandPaletteModal } from '../features/search/CommandPaletteModal';
import { CopilotDrawer } from '../features/copilot/CopilotDrawer';

interface NavItem {
  name: string;
  href: string;
  icon: React.ElementType;
  badge?: string;
  category: 'core' | 'sales' | 'operations' | 'intelligence' | 'admin';
}

const navItems: NavItem[] = [
  { name: 'Overview', href: '/', icon: LayoutDashboard, category: 'core' },
  { name: 'Leads', href: '/leads', icon: UserCheck, badge: 'Phase 6', category: 'sales' },
  { name: 'Customers', href: '/customers', icon: Building2, badge: 'Phase 4', category: 'sales' },
  { name: 'Contacts', href: '/contacts', icon: Users, badge: 'Phase 4', category: 'sales' },
  { name: 'Opportunities', href: '/opportunities', icon: TrendingUp, badge: 'Phase 7', category: 'sales' },
  { name: 'Pipelines', href: '/pipelines', icon: GitPullRequest, badge: 'Phase 7', category: 'sales' },
  { name: 'Territories', href: '/territories', icon: Globe, badge: 'Enterprise', category: 'sales' },
  { name: 'Territory Balancing', href: '/territory-planning', icon: Compass, badge: 'Gini', category: 'sales' },
  { name: 'Deal War Rooms', href: '/war-rooms', icon: Users, badge: 'Live', category: 'sales' },
  { name: 'Partner Portal', href: '/partners', icon: Handshake, badge: 'Co-Sell', category: 'sales' },
  { name: 'Leaderboard Arena', href: '/leaderboard', icon: Trophy, badge: 'Sprint', category: 'sales' },

  { name: 'Activities', href: '/activities', icon: Activity, badge: 'Phase 5', category: 'operations' },
  { name: 'Tasks & Follow-ups', href: '/tasks', icon: CheckSquare, badge: 'Phase 8', category: 'operations' },
  { name: 'Helpdesk & SLA', href: '/helpdesk', icon: LifeBuoy, badge: 'Support', category: 'operations' },
  { name: 'Customer Assets', href: '/assets', icon: Key, badge: 'Licenses', category: 'operations' },
  { name: 'Communications', href: '/communications', icon: MessageSquare, badge: 'Phase 9', category: 'operations' },
  { name: 'CTI Call Center', href: '/telephony', icon: PhoneCall, badge: 'Voice', category: 'operations' },
  { name: 'Live Call Coaching', href: '/live-call-coaching', icon: Mic, badge: 'AI Coach', category: 'operations' },
  { name: 'Meeting Summaries', href: '/meeting-summaries', icon: FileText, badge: 'AI Recap', category: 'operations' },
  { name: 'Email Sequences', href: '/email-campaigns', icon: Mail, badge: 'Campaigns', category: 'operations' },
  { name: 'Quotes', href: '/quotes', icon: FileText, badge: 'Phase 10', category: 'operations' },
  { name: 'Deal Desk Approvals', href: '/deal-desk', icon: FileCheck, badge: 'Margin', category: 'operations' },
  { name: 'Pricebooks', href: '/pricebooks', icon: Book, badge: 'Catalogs', category: 'operations' },
  { name: 'CPQ Pricing Rules', href: '/cpq-pricing', icon: Tag, badge: 'Pricing', category: 'operations' },
  { name: 'Contracts & E-Sign', href: '/contracts', icon: FileText, badge: 'E-Sign', category: 'operations' },
  { name: 'Document Studio', href: '/documents', icon: FileCode, badge: 'Templates', category: 'operations' },
  { name: 'Sales Content Hub', href: '/sales-content', icon: BookOpen, badge: 'Enable', category: 'operations' },
  { name: 'Knowledge Wiki', href: '/knowledge', icon: BookOpen, badge: 'Docs', category: 'operations' },
  { name: 'Invoices', href: '/invoices', icon: CreditCard, badge: 'Phase 10', category: 'operations' },
  { name: 'ERP Revenue Sync', href: '/erp-sync', icon: Landmark, badge: 'ASC 606', category: 'operations' },
  { name: 'Workflow Rules', href: '/workflows', icon: Sliders, badge: 'Automation', category: 'operations' },
  { name: 'Calendar', href: '/calendar', icon: Calendar, badge: 'Phase 12', category: 'operations' },

  { name: 'Customer Journey', href: '/journey', icon: Layers, badge: 'Phase 11', category: 'intelligence' },
  { name: 'Customer Health Radar', href: '/customer-health', icon: HeartPulse, badge: 'Retention', category: 'intelligence' },
  { name: 'Revenue Analytics', href: '/analytics', icon: BarChart3, badge: 'Phase 13', category: 'intelligence' },
  { name: 'Executive Briefing', href: '/executive-briefing', icon: Presentation, badge: 'QBR', category: 'intelligence' },
  { name: 'Partner Attribution', href: '/partner-attribution', icon: GitFork, badge: 'RevShare', category: 'intelligence' },
  { name: 'RevOps Unit Econ', href: '/revenue-ops', icon: TrendingUp, badge: 'Unit Econ', category: 'intelligence' },
  { name: 'Predictive ML Radar', href: '/predictive-ai', icon: Brain, badge: 'AI Radar', category: 'intelligence' },
  { name: 'Buyer Intent Radar', href: '/intent-radar', icon: Radar, badge: 'Surge', category: 'intelligence' },
  { name: 'SaaS Benchmarks', href: '/benchmarks', icon: Scale, badge: 'Bessemer', category: 'intelligence' },
  { name: 'AI Decision Hub', href: '/ai-insights', icon: Sparkles, badge: 'Phase 16', category: 'intelligence' },
  { name: 'Segmentation & NBA', href: '/segmentation', icon: Brain, badge: 'Phase 17', category: 'intelligence' },
  { name: 'Forecast Simulator', href: '/forecast-simulator', icon: LineChart, badge: 'Phase 18', category: 'intelligence' },
  { name: 'Nexus Copilot', href: '/copilot', icon: Bot, badge: 'Phase 19', category: 'intelligence' },
  { name: 'Unified Search', href: '/search', icon: Search, badge: 'Phase 15', category: 'intelligence' },

  { name: 'App Directory', href: '/integrations', icon: Layers, badge: 'Connectors', category: 'admin' },
  { name: 'Webhook Mesh', href: '/webhooks', icon: Webhook, badge: 'Mesh', category: 'admin' },
  { name: 'Developer Hub', href: '/developer', icon: Code, badge: 'API', category: 'admin' },
  { name: 'System Topology', href: '/system-topology', icon: Network, badge: 'Infra', category: 'admin' },
  { name: 'CQRS Event Stream', href: '/event-stream', icon: History, badge: 'Audit', category: 'admin' },
  { name: 'SOC 2 Evidence', href: '/soc2-compliance', icon: ShieldCheck, badge: 'AICPA', category: 'admin' },
  { name: 'Data Retention Tiering', href: '/data-retention', icon: Archive, badge: 'Glacier', category: 'admin' },
  { name: 'Tenant Sandboxes', href: '/sandboxes', icon: Box, badge: 'UAT', category: 'admin' },
  { name: 'SCIM Directory', href: '/scim-directory', icon: Users2, badge: 'IdP', category: 'admin' },
  { name: 'Mobile Companion', href: '/mobile-preview', icon: Smartphone, badge: 'PWA', category: 'admin' },
  { name: 'DLP Masking Engine', href: '/dlp-policies', icon: ShieldAlert, badge: 'PCI-DSS', category: 'admin' },
  { name: 'White-Label Studio', href: '/white-label', icon: Palette, badge: 'Themes', category: 'admin' },
  { name: 'Data Governance', href: '/governance', icon: ShieldCheck, badge: 'Compliance', category: 'admin' },
  { name: 'Data Pipeline', href: '/data-pipeline', icon: Database, badge: 'Phase 14', category: 'admin' },
  { name: 'Audit & Security', href: '/audit', icon: ShieldCheck, badge: 'Phase 20', category: 'admin' },
  { name: 'Custom Fields', href: '/settings/custom-fields', icon: Sliders, badge: 'Phase 21', category: 'admin' },
  { name: 'Settings', href: '/settings', icon: Settings, category: 'admin' },
];

export const AppLayout: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { currentOrganization, organizations, switchOrganization } = useOrganization();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [tenantDropdownOpen, setTenantDropdownOpen] = useState(false);
  const [createOrgModalOpen, setCreateOrgModalOpen] = useState(false);
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [copilotOpen, setCopilotOpen] = useState(false);

  const userDropdownRef = useRef<HTMLDivElement>(null);
  const tenantDropdownRef = useRef<HTMLDivElement>(null);

  // Global Ctrl + K / Cmd + K listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        setCommandPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (userDropdownRef.current && !userDropdownRef.current.contains(event.target as Node)) {
        setUserDropdownOpen(false);
      }
      if (tenantDropdownRef.current && !tenantDropdownRef.current.contains(event.target as Node)) {
        setTenantDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Poll backend health status
  const { data: healthData, isError: healthError } = useQuery({
    queryKey: ['system-health'],
    queryFn: () => api.get<HealthStatus>('/health'),
    refetchInterval: 10000,
  });

  const isConnected = !healthError && healthData?.data?.status === 'healthy';

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const initials = user
    ? `${user.first_name?.charAt(0) || ''}${user.last_name?.charAt(0) || ''}`.toUpperCase()
    : 'SA';

  return (
    <div className="flex h-screen bg-[#060b14] text-slate-100 overflow-hidden">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-slate-950/80 z-40 lg:hidden backdrop-blur-sm"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 w-64 bg-slate-900/90 border-r border-slate-800/80 flex flex-col transition-transform duration-200 ease-in-out ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Brand Header */}
        <div className="h-16 flex items-center justify-between px-5 border-b border-slate-800/80 bg-slate-950/40">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-brand-600 to-cyan-400 flex items-center justify-center shadow-lg shadow-brand-500/25">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <div>
              <span className="font-bold text-base tracking-tight bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">
                Nexus<span className="text-brand-400">CRM</span>
              </span>
              <span className="block text-[10px] text-slate-400 tracking-wider uppercase font-medium">Enterprise SaaS</span>
            </div>
          </Link>
          <button
            className="lg:hidden text-slate-400 hover:text-white"
            onClick={() => setSidebarOpen(false)}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tenant Switcher Dropdown */}
        <div className="relative px-3 py-2.5 border-b border-slate-800/60 bg-slate-950/30" ref={tenantDropdownRef}>
          <button
            onClick={() => setTenantDropdownOpen(!tenantDropdownOpen)}
            className="w-full flex items-center justify-between p-2 rounded-lg bg-slate-900/80 hover:bg-slate-800/80 border border-slate-800 transition text-left focus:outline-none"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-6 h-6 rounded-md bg-brand-500/10 border border-brand-500/30 flex items-center justify-center text-brand-400 shrink-0">
                <Building2 className="w-3.5 h-3.5" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-slate-200 truncate">
                  {currentOrganization?.name || 'Loading Org...'}
                </p>
                <p className="text-[10px] text-slate-400 truncate">
                  {currentOrganization?.current_user_role || 'Tenant'}
                </p>
              </div>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0 ml-2" />
          </button>

          {/* Tenant Dropdown Menu */}
          {tenantDropdownOpen && (
            <div className="absolute left-3 right-3 mt-1.5 rounded-xl bg-slate-900 border border-slate-800 shadow-2xl py-1.5 z-50">
              <div className="px-3 py-1.5 border-b border-slate-800 text-[10px] uppercase font-bold text-slate-400">
                Workspaces ({organizations.length})
              </div>
              <div className="max-h-48 overflow-y-auto py-1">
                {organizations.map((org) => {
                  const isSelected = org.id === currentOrganization?.id;
                  return (
                    <button
                      key={org.id}
                      onClick={() => {
                        switchOrganization(org.id);
                        setTenantDropdownOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-3 py-2 text-xs transition ${
                        isSelected
                          ? 'bg-brand-500/15 text-brand-400 font-semibold'
                          : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                      }`}
                    >
                      <span className="truncate">{org.name}</span>
                      {isSelected && <Check className="w-3.5 h-3.5 text-brand-400" />}
                    </button>
                  );
                })}
              </div>
              <div className="pt-1 border-t border-slate-800">
                <button
                  onClick={() => {
                    setTenantDropdownOpen(false);
                    setCreateOrgModalOpen(true);
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2 text-xs text-brand-400 hover:bg-brand-500/10 transition font-medium"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>New Workspace</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
          {/* Core & Sales */}
          <div>
            <div className="px-3 mb-2 text-[10px] font-bold uppercase tracking-wider text-slate-500">Sales & CRM</div>
            <div className="space-y-1">
              {navItems.filter((i) => i.category === 'core' || i.category === 'sales').map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.href;
                return (
                  <Link
                    key={item.name}
                    to={item.href}
                    onClick={() => setSidebarOpen(false)}
                    className={`flex items-center justify-between px-3 py-2 text-xs font-medium rounded-lg transition-all ${
                      isActive
                        ? 'bg-brand-500/15 text-brand-400 border border-brand-500/30'
                        : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Icon className={`w-4 h-4 ${isActive ? 'text-brand-400' : 'text-slate-400'}`} />
                      <span>{item.name}</span>
                    </div>
                    {item.badge && (
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700">
                        {item.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Operations */}
          <div>
            <div className="px-3 mb-2 text-[10px] font-bold uppercase tracking-wider text-slate-500">Revenue Operations</div>
            <div className="space-y-1">
              {navItems.filter((i) => i.category === 'operations').map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.href;
                return (
                  <Link
                    key={item.name}
                    to={item.href}
                    onClick={() => setSidebarOpen(false)}
                    className={`flex items-center justify-between px-3 py-2 text-xs font-medium rounded-lg transition-all ${
                      isActive
                        ? 'bg-brand-500/15 text-brand-400 border border-brand-500/30'
                        : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Icon className={`w-4 h-4 ${isActive ? 'text-brand-400' : 'text-slate-400'}`} />
                      <span>{item.name}</span>
                    </div>
                    {item.badge && (
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700">
                        {item.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Intelligence */}
          <div>
            <div className="px-3 mb-2 text-[10px] font-bold uppercase tracking-wider text-slate-500">Intelligence & AI</div>
            <div className="space-y-1">
              {navItems.filter((i) => i.category === 'intelligence').map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.href;
                return (
                  <Link
                    key={item.name}
                    to={item.href}
                    onClick={() => setSidebarOpen(false)}
                    className={`flex items-center justify-between px-3 py-2 text-xs font-medium rounded-lg transition-all ${
                      isActive
                        ? 'bg-brand-500/15 text-brand-400 border border-brand-500/30'
                        : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Icon className={`w-4 h-4 ${isActive ? 'text-brand-400' : 'text-slate-400'}`} />
                      <span>{item.name}</span>
                    </div>
                    {item.badge && (
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-purple-950/60 text-purple-300 border border-purple-800/40">
                        {item.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        </nav>

        {/* Sidebar Footer */}
        <div className="p-3 border-t border-slate-800/80 bg-slate-950/30 flex items-center justify-between text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <span className={`w-2 h-2 rounded-full ${isConnected ? 'bg-emerald-400 animate-pulse' : 'bg-rose-500'}`} />
            <span className="text-[11px] font-medium">{isConnected ? 'API Live (v0.1.0)' : 'API Disconnected'}</span>
          </div>
          <Link to="/settings" className="text-slate-400 hover:text-white transition">
            <Settings className="w-4 h-4" />
          </Link>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top Navigation Bar */}
        <header className="h-16 bg-slate-900/60 border-b border-slate-800/80 backdrop-blur-md flex items-center justify-between px-5 z-20">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden text-slate-400 hover:text-slate-200"
            >
              <Menu className="w-5 h-5" />
            </button>

            {/* Quick Search */}
            <div
              onClick={() => setCommandPaletteOpen(true)}
              className="relative w-64 md:w-80 cursor-pointer"
            >
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                readOnly
                placeholder="Search customers, leads, deals... (Ctrl + K)"
                className="w-full bg-slate-950/60 border border-slate-800/80 rounded-lg pl-9 pr-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-brand-500 cursor-pointer"
              />
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Health Badge */}
            <div className="hidden sm:flex items-center gap-2 px-2.5 py-1 rounded-lg bg-slate-950/60 border border-slate-800 text-xs">
              <Server className="w-3.5 h-3.5 text-slate-400" />
              <span className="text-slate-400">Backend:</span>
              <span className={`font-semibold ${isConnected ? 'text-emerald-400' : 'text-rose-400'}`}>
                {isConnected ? 'Healthy' : 'Connecting...'}
              </span>
            </div>

            {/* Real-time Notification Center */}
            <NotificationBellDropdown />

            {/* AI Copilot Drawer Trigger */}
            <button
              onClick={() => setCopilotOpen(true)}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-brand-500/20 text-brand-300 border border-brand-500/30 hover:bg-brand-500/30 transition text-xs font-semibold"
            >
              <Bot className="w-4 h-4 text-brand-400" />
              <span className="hidden sm:inline">Ask Copilot</span>
            </button>

            {/* User Profile Dropdown */}
            <div className="relative" ref={userDropdownRef}>
              <button
                onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                className="flex items-center gap-2.5 pl-2 border-l border-slate-800 hover:opacity-90 transition focus:outline-none"
              >
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-brand-500 to-indigo-600 flex items-center justify-center font-bold text-xs text-white shadow-md">
                  {initials}
                </div>
                <div className="hidden md:block text-left">
                  <div className="text-xs font-semibold text-slate-200 leading-tight">
                    {user?.full_name || 'Admin User'}
                  </div>
                  <div className="text-[10px] text-slate-400 leading-tight truncate max-w-[120px]">
                    {user?.email || 'admin@nexuscrm.io'}
                  </div>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400 hidden md:block" />
              </button>

              {userDropdownOpen && (
                <div className="absolute right-0 mt-2 w-52 rounded-xl bg-slate-900 border border-slate-800 shadow-2xl py-1.5 z-50 animate-in fade-in zoom-in-95 duration-100">
                  <div className="px-3.5 py-2 border-b border-slate-800/80">
                    <p className="text-xs font-semibold text-white">{user?.full_name}</p>
                    <p className="text-[10px] text-slate-400 truncate">{user?.email}</p>
                  </div>
                  <div className="py-1">
                    <Link
                      to="/profile"
                      onClick={() => setUserDropdownOpen(false)}
                      className="flex items-center gap-2.5 px-3.5 py-2 text-xs text-slate-300 hover:bg-slate-800 hover:text-white transition"
                    >
                      <UserIcon className="w-4 h-4 text-slate-400" />
                      <span>Account Profile</span>
                    </Link>
                    <Link
                      to="/settings"
                      onClick={() => setUserDropdownOpen(false)}
                      className="flex items-center gap-2.5 px-3.5 py-2 text-xs text-slate-300 hover:bg-slate-800 hover:text-white transition"
                    >
                      <Settings className="w-4 h-4 text-slate-400" />
                      <span>Workspace Settings</span>
                    </Link>
                  </div>
                  <div className="pt-1 border-t border-slate-800/80">
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs text-rose-400 hover:bg-rose-500/10 transition text-left"
                    >
                      <LogOut className="w-4 h-4 text-rose-400" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Dynamic Page Content */}
        <main className="flex-1 overflow-y-auto p-6 bg-[#060b14]">
          <div className="max-w-7xl mx-auto space-y-6">
            <Outlet />
          </div>
        </main>
      </div>

      {/* Create Workspace Modal */}
      <CreateOrganizationModal
        isOpen={createOrgModalOpen}
        onClose={() => setCreateOrgModalOpen(false)}
      />

      {/* Global Command Palette Modal */}
      <CommandPaletteModal
        isOpen={commandPaletteOpen}
        onClose={() => setCommandPaletteOpen(false)}
      />

      {/* Global AI Copilot Slide-out Drawer */}
      <CopilotDrawer
        isOpen={copilotOpen}
        onClose={() => setCopilotOpen(false)}
      />
    </div>
  );
};
