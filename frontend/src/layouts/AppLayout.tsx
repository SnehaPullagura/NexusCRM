import React, { useState } from 'react';
import { Link, useLocation, Outlet } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  UserCheck,
  Building2,
  TrendingUp,
  GitPullRequest,
  Activity,
  CheckSquare,
  FileText,
  CreditCard,
  Calendar,
  BarChart3,
  Search,
  Sparkles,
  Settings,
  Bell,
  ShieldCheck,
  Menu,
  X,
  Server,
  Layers,
} from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { api } from '../services/apiClient';
import { HealthStatus } from '../types/api';
import { Badge } from '../components/ui/Badge';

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
  
  { name: 'Activities', href: '/activities', icon: Activity, badge: 'Phase 5', category: 'operations' },
  { name: 'Tasks & Follow-ups', href: '/tasks', icon: CheckSquare, badge: 'Phase 8', category: 'operations' },
  { name: 'Quotes', href: '/quotes', icon: FileText, badge: 'Phase 10', category: 'operations' },
  { name: 'Invoices', href: '/invoices', icon: CreditCard, badge: 'Phase 10', category: 'operations' },
  { name: 'Calendar', href: '/calendar', icon: Calendar, badge: 'Phase 12', category: 'operations' },

  { name: 'Customer Journey', href: '/journey', icon: Layers, badge: 'Phase 11', category: 'intelligence' },
  { name: 'Revenue Analytics', href: '/analytics', icon: BarChart3, badge: 'Phase 13', category: 'intelligence' },
  { name: 'AI Decision Hub', href: '/ai-insights', icon: Sparkles, badge: 'Phase 16-19', category: 'intelligence' },
  { name: 'Unified Search', href: '/search', icon: Search, badge: 'Phase 15', category: 'intelligence' },

  { name: 'Audit & Security', href: '/audit', icon: ShieldCheck, badge: 'Phase 20', category: 'admin' },
  { name: 'Settings', href: '/settings', icon: Settings, category: 'admin' },
];

export const AppLayout: React.FC = () => {
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Poll backend health status
  const { data: healthData, isError: healthError } = useQuery({
    queryKey: ['system-health'],
    queryFn: () => api.get<HealthStatus>('/health'),
    refetchInterval: 10000,
  });

  const isConnected = !healthError && healthData?.data?.status === 'healthy';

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

        {/* Tenant Indicator */}
        <div className="px-4 py-3 border-b border-slate-800/50 bg-slate-900/40">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Building2 className="w-4 h-4 text-brand-400" />
              <div className="text-xs font-semibold text-slate-200 truncate">Acme Global Org</div>
            </div>
            <Badge variant="info" size="sm">Tenant</Badge>
          </div>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
          {/* Core & Sales */}
          <div>
            <div className="px-3 mb-2 text-[10px] font-bold uppercase tracking-wider text-slate-500">Sales & CRM</div>
            <div className="space-y-1">
              {navItems.filter(i => i.category === 'core' || i.category === 'sales').map((item) => {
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
              {navItems.filter(i => i.category === 'operations').map((item) => {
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
              {navItems.filter(i => i.category === 'intelligence').map((item) => {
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
            <div className="relative w-64 md:w-80">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search customers, leads, deals... (Ctrl + K)"
                className="w-full bg-slate-950/60 border border-slate-800/80 rounded-lg pl-9 pr-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-brand-500"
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

            {/* Notifications */}
            <button className="relative p-2 rounded-lg text-slate-400 hover:bg-slate-800 hover:text-slate-200 transition">
              <Bell className="w-4 h-4" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-brand-500" />
            </button>

            {/* User Profile */}
            <div className="flex items-center gap-2.5 pl-2 border-l border-slate-800">
              <div className="w-7 h-7 rounded-full bg-gradient-to-br from-brand-500 to-indigo-600 flex items-center justify-center font-bold text-xs text-white shadow-md">
                SA
              </div>
              <div className="hidden md:block text-left">
                <div className="text-xs font-semibold text-slate-200 leading-tight">Admin User</div>
                <div className="text-[10px] text-slate-400 leading-tight">Organization Owner</div>
              </div>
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
    </div>
  );
};
