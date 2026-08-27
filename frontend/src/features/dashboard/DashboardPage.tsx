import React from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Server,
  Database,
  Layers,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  Clock,
  ArrowRight,
  TrendingUp,
  Cpu,
  GitBranch,
} from 'lucide-react';
import { api } from '../../services/apiClient';
import { DBHealthStatus, HealthStatus, ModulesHealthStatus, SystemMetrics } from '../../types/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';

export const DashboardPage: React.FC = () => {
  // Query backend health
  const { data: healthRes, isLoading: healthLoading } = useQuery({
    queryKey: ['health'],
    queryFn: () => api.get<HealthStatus>('/health'),
  });

  // Query database health
  const { data: dbHealthRes, isLoading: dbLoading } = useQuery({
    queryKey: ['health-db'],
    queryFn: () => api.get<DBHealthStatus>('/health/db'),
  });

  // Query system metrics
  const { data: systemRes } = useQuery({
    queryKey: ['health-system'],
    queryFn: () => api.get<SystemMetrics>('/health/system'),
  });

  // Query registered modules
  const { data: modulesRes } = useQuery({
    queryKey: ['health-modules'],
    queryFn: () => api.get<ModulesHealthStatus>('/health/modules'),
  });

  const health = healthRes?.data;
  const dbHealth = dbHealthRes?.data;
  const system = systemRes?.data;
  const modules = modulesRes?.data?.modules || {};

  return (
    <div className="space-y-6">
      {/* Hero Welcome Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-brand-900/60 via-slate-900/80 to-slate-900/60 border border-brand-500/20 p-6 md:p-8 backdrop-blur-xl shadow-2xl">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Badge variant="success" size="md">Phase 1: Foundation Active</Badge>
              <Badge variant="neutral" size="sm">Target: 50,000+ LOC</Badge>
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">
              Nexus<span className="text-brand-400">CRM</span> Operational Platform
            </h1>
            <p className="text-xs md:text-sm text-slate-300 max-w-2xl leading-relaxed">
              Intelligent Customer Relationship & Revenue Operations Platform with unified customer journey tracking, explainable scikit-learn AI decision models, and strict multi-tenant isolation.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <a href="http://localhost:8000/docs" target="_blank" rel="noreferrer">
              <Button variant="outline" size="sm" rightIcon={<ArrowRight className="w-3.5 h-3.5" />}>
                Swagger API Docs
              </Button>
            </a>
            <Button variant="primary" size="sm" leftIcon={<Sparkles className="w-3.5 h-3.5" />}>
              Architecture Roadmap
            </Button>
          </div>
        </div>

        {/* Background glow decoration */}
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-brand-500/10 rounded-full blur-3xl pointer-events-none" />
      </div>

      {/* Top 4 KPI Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Core API Status */}
        <Card className="glass-card">
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-xs font-medium text-slate-400">Backend API</p>
              <div className="flex items-center gap-2">
                <span className="text-lg font-bold text-white">
                  {healthLoading ? 'Checking...' : health?.status === 'healthy' ? 'FastAPI 0.115+' : 'Degraded'}
                </span>
              </div>
              <p className="text-[11px] text-emerald-400 flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" /> Uptime: {health?.uptime_seconds || 0}s
              </p>
            </div>
            <div className="p-3 rounded-xl bg-brand-500/10 border border-brand-500/20 text-brand-400">
              <Server className="w-5 h-5" />
            </div>
          </div>
        </Card>

        {/* Database Status */}
        <Card className="glass-card">
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-xs font-medium text-slate-400">Database Engine</p>
              <div className="flex items-center gap-2">
                <span className="text-lg font-bold text-white">
                  {dbLoading ? 'Checking...' : dbHealth?.database_connected ? 'SQLAlchemy 2.0' : 'Disconnected'}
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                Driver: {dbHealth?.database_url_scheme || 'async'}
              </p>
            </div>
            <div className="p-3 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400">
              <Database className="w-5 h-5" />
            </div>
          </div>
        </Card>

        {/* Total Modules */}
        <Card className="glass-card">
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-xs font-medium text-slate-400">Domain Modules</p>
              <div className="flex items-center gap-2">
                <span className="text-lg font-bold text-white">25 Registered</span>
              </div>
              <p className="text-[11px] text-brand-400 flex items-center gap-1">
                <Layers className="w-3 h-3" /> 22-Phase Architecture
              </p>
            </div>
            <div className="p-3 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-400">
              <Layers className="w-5 h-5" />
            </div>
          </div>
        </Card>

        {/* Python Environment */}
        <Card className="glass-card">
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-xs font-medium text-slate-400">Runtime Platform</p>
              <div className="flex items-center gap-2">
                <span className="text-lg font-bold text-white">
                  Python {system?.python_version || '3.13+'}
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                PID: {system?.pid || 1} • {system?.architecture || 'x64'}
              </p>
            </div>
            <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400">
              <Cpu className="w-5 h-5" />
            </div>
          </div>
        </Card>
      </div>

      {/* Architectural Pillars */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <Card className="glass-card">
          <CardHeader>
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-lg bg-brand-500/10 text-brand-400 border border-brand-500/20">
                <GitBranch className="w-4 h-4" />
              </div>
              <div>
                <CardTitle className="text-sm">Modular Monolith Core</CardTitle>
                <CardDescription>Strict Domain Boundaries</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="text-xs text-slate-300 space-y-2">
            <p>
              High-cohesion business domains with strictly isolated models, schemas, repositories, and routers.
            </p>
            <div className="pt-2 flex items-center gap-1.5 text-brand-400 font-semibold">
              <CheckCircle2 className="w-3.5 h-3.5" /> Repository Pattern + Async Sessions
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card">
          <CardHeader>
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-lg bg-purple-500/10 text-purple-400 border border-purple-500/20">
                <TrendingUp className="w-4 h-4" />
              </div>
              <div>
                <CardTitle className="text-sm">Customer Journey Engine</CardTitle>
                <CardDescription>Unified Touchpoint Model</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="text-xs text-slate-300 space-y-2">
            <p>
              All customer activities (calls, emails, meetings, demos, quotes, stage movements) feed into an immutable event stream.
            </p>
            <div className="pt-2 flex items-center gap-1.5 text-purple-400 font-semibold">
              <CheckCircle2 className="w-3.5 h-3.5" /> Asynchronous Domain Event Bus
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card">
          <CardHeader>
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div>
                <CardTitle className="text-sm">Multi-Tenant Isolation</CardTitle>
                <CardDescription>Row-Level Security Scoping</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="text-xs text-slate-300 space-y-2">
            <p>
              Every tenant entity inherits `TenantMixin` and is automatically scoped to `organization_id` at the base repository level.
            </p>
            <div className="pt-2 flex items-center gap-1.5 text-emerald-400 font-semibold">
              <CheckCircle2 className="w-3.5 h-3.5" /> JWT Auth + RBAC Permissions
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Module Matrix */}
      <Card className="glass-card">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-base flex items-center gap-2">
                <Layers className="w-4 h-4 text-brand-400" />
                25 Domain Modules Roadmap & Matrix
              </CardTitle>
              <CardDescription>
                Incremental test-driven development status according to the NexusCRM Master Handover document
              </CardDescription>
            </div>
            <Badge variant="info">Phase 1 Complete</Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
            {Object.entries(modules).map(([key, info]) => {
              const isPhase1 = key === '25_settings';
              return (
                <div
                  key={key}
                  className={`p-3 rounded-xl border transition duration-150 ${
                    isPhase1
                      ? 'bg-emerald-950/20 border-emerald-500/30'
                      : 'bg-slate-900/40 border-slate-800/80 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[10px] font-mono text-slate-400 uppercase">
                      {key.split('_')[0]}
                    </span>
                    {isPhase1 ? (
                      <span className="w-2 h-2 rounded-full bg-emerald-400" />
                    ) : (
                      <Clock className="w-3 h-3 text-slate-500" />
                    )}
                  </div>
                  <h4 className="text-xs font-semibold text-slate-200 truncate">{info.name}</h4>
                  <p className="text-[10px] text-slate-400 mt-1 capitalize">{info.status.replace(/_/g, ' ')}</p>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
