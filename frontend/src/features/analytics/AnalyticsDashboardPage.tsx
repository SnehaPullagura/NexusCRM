import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { analyticsService } from '../../services/analyticsService';
import { ReportExportFormat, ReportType } from '../../types/analytics';
import {
  BarChart3,
  TrendingUp,
  DollarSign,
  Zap,
  Download,
  Flame,
  Layers,
  ArrowDownRight,
  ShieldCheck,
  Percent,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Spinner } from '../../components/ui/Spinner';

export const AnalyticsDashboardPage: React.FC = () => {
  const [isExporting, setIsExporting] = useState(false);

  // 1. Fetch Executive Dashboard
  const { data: dashboard, isLoading, refetch } = useQuery({
    queryKey: ['executive-dashboard'],
    queryFn: () => analyticsService.getDashboard(),
  });

  const handleExport = async (reportType: ReportType, format: ReportExportFormat) => {
    setIsExporting(true);
    try {
      await analyticsService.downloadReport(reportType, format);
    } finally {
      setIsExporting(false);
    }
  };

  if (isLoading || !dashboard) {
    return (
      <div className="py-24 flex justify-center">
        <Spinner size="lg" className="text-brand-400" />
      </div>
    );
  }

  const { revenue, velocity, funnel, top_reps, monthly_trends, top_lead_sources } = dashboard;
  const maxTrendRevenue = Math.max(...monthly_trends.map((t) => t.revenue), 1);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
            <BarChart3 className="w-6 h-6 text-brand-400" />
            Revenue & Pipeline Executive BI
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Real-time MRR/ARR tracking, sales pipeline velocity, conversion funnels, and rep performance analytics
          </p>
        </div>

        {/* 1-Click Export Actions */}
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            leftIcon={<Download className="w-3.5 h-3.5 text-cyan-400" />}
            onClick={() => handleExport('EXECUTIVE_REVENUE', 'CSV')}
            disabled={isExporting}
          >
            Export CSV
          </Button>
          <Button
            variant="outline"
            size="sm"
            leftIcon={<Download className="w-3.5 h-3.5 text-brand-400" />}
            onClick={() => handleExport('EXECUTIVE_REVENUE', 'JSON')}
            disabled={isExporting}
          >
            Export JSON
          </Button>
          <Button variant="primary" size="sm" onClick={() => refetch()}>
            Refresh
          </Button>
        </div>
      </div>

      {/* 4 Primary KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* KPI 1: MRR & ARR */}
        <Card className="glass-card">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-400 font-medium">Monthly Recurring Revenue</p>
              <p className="text-2xl font-bold text-white mt-0.5 font-mono">
                ${revenue.mrr.toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </p>
              <p className="text-[11px] text-emerald-400 mt-1 font-semibold flex items-center gap-1">
                <TrendingUp className="w-3 h-3" />
                ARR: ${revenue.arr.toLocaleString(undefined, { minimumFractionDigits: 0 })}
              </p>
            </div>
            <div className="p-2.5 rounded-xl bg-brand-500/10 border border-brand-500/20 text-brand-400">
              <DollarSign className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>

        {/* KPI 2: Pipeline Velocity */}
        <Card className="glass-card">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-400 font-medium">Pipeline Velocity Index</p>
              <p className="text-2xl font-bold text-amber-400 mt-0.5 font-mono">
                ${velocity.velocity_score.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                <span className="text-xs font-normal text-slate-400">/day</span>
              </p>
              <p className="text-[11px] text-slate-400 mt-1 font-mono">
                {velocity.open_deals_count} open deals • {velocity.avg_cycle_length_days}d cycle
              </p>
            </div>
            <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400">
              <Zap className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>

        {/* KPI 3: Win Rate & Deal Size */}
        <Card className="glass-card">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-400 font-medium">Sales Win-Loss Ratio</p>
              <p className="text-2xl font-bold text-emerald-400 mt-0.5 font-mono">
                {velocity.win_rate_pct}%
              </p>
              <p className="text-[11px] text-slate-400 mt-1 font-mono">
                Avg Size: ${velocity.avg_deal_size.toLocaleString(undefined, { minimumFractionDigits: 0 })}
              </p>
            </div>
            <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
              <Percent className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>

        {/* KPI 4: Net Retention & Churn */}
        <Card className="glass-card">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-400 font-medium">Net Revenue Retention</p>
              <p className="text-2xl font-bold text-cyan-400 mt-0.5 font-mono">
                {revenue.net_retention_rate_pct}%
              </p>
              <p className="text-[11px] text-slate-400 mt-1 font-mono">
                Churn Rate: {revenue.churn_rate_pct}%
              </p>
            </div>
            <div className="p-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400">
              <ShieldCheck className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main 2-Column Analytics Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Monthly Revenue Trends */}
        <Card className="glass-card">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-base">Monthly Revenue Inflow</CardTitle>
                <CardDescription>Historical and projected billing volume over 6 months</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="h-56 flex items-end justify-between gap-3 pt-6 pb-2 px-2 bg-slate-950/60 rounded-xl border border-slate-800">
              {monthly_trends.map((item, idx) => {
                const heightPct = Math.max(15, (item.revenue / maxTrendRevenue) * 100);
                return (
                  <div key={idx} className="flex-1 flex flex-col items-center gap-2 h-full justify-end group">
                    {/* Tooltip on hover */}
                    <span className="text-[10px] font-mono text-slate-300 opacity-0 group-hover:opacity-100 transition whitespace-nowrap">
                      ${(item.revenue / 1000).toFixed(0)}k
                    </span>
                    {/* Bar */}
                    <div
                      className="w-full max-w-[36px] bg-gradient-to-t from-brand-600 to-cyan-400 rounded-t-lg transition-all duration-300 group-hover:brightness-125"
                      style={{ height: `${heightPct}%` }}
                    />
                    {/* Label */}
                    <span className="text-[10px] font-medium text-slate-400 truncate w-full text-center">
                      {item.month_label.split(' ')[0]}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="grid grid-cols-3 gap-2 pt-2 text-center text-xs font-mono">
              <div className="p-2 rounded-lg bg-slate-900/60 border border-slate-800">
                <span className="text-slate-500 block text-[10px]">Total Invoiced</span>
                <span className="font-bold text-slate-100">
                  ${revenue.total_revenue.toLocaleString()}
                </span>
              </div>
              <div className="p-2 rounded-lg bg-slate-900/60 border border-slate-800">
                <span className="text-slate-500 block text-[10px]">Collected Cash</span>
                <span className="font-bold text-emerald-400">
                  ${revenue.collected_cash.toLocaleString()}
                </span>
              </div>
              <div className="p-2 rounded-lg bg-slate-900/60 border border-slate-800">
                <span className="text-slate-500 block text-[10px]">Outstanding</span>
                <span className="font-bold text-amber-400">
                  ${revenue.outstanding_receivables.toLocaleString()}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Right: Sales Pipeline Conversion Funnel */}
        <Card className="glass-card">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-base">Sales Conversion Funnel</CardTitle>
                <CardDescription>Stage-by-stage deal volume & drop-off velocity</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-3.5">
            {funnel.length === 0 ? (
              <div className="text-center py-12 text-xs text-slate-500">
                <Layers className="w-8 h-8 mx-auto text-slate-600 mb-1" />
                <p>No active pipeline stages configured.</p>
              </div>
            ) : (
              funnel.map((stage) => (
                <div key={stage.stage_id} className="space-y-1">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-semibold text-slate-200">{stage.stage_name}</span>
                    <div className="flex items-center gap-3 font-mono text-[11px]">
                      <span className="text-slate-400">{stage.deals_count} deals</span>
                      <span className="font-bold text-brand-300">
                        ${stage.total_value.toLocaleString(undefined, { minimumFractionDigits: 0 })}
                      </span>
                    </div>
                  </div>

                  <div className="w-full h-3 bg-slate-950 rounded-full overflow-hidden border border-slate-800 flex">
                    <div
                      className="h-full bg-gradient-to-r from-brand-500 to-indigo-500 rounded-full transition-all"
                      style={{ width: `${Math.max(5, stage.conversion_from_prev_pct)}%` }}
                    />
                  </div>

                  <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                    <span>Conv: {stage.conversion_from_prev_pct}%</span>
                    {stage.drop_off_pct > 0 && (
                      <span className="text-rose-400 flex items-center gap-0.5">
                        <ArrowDownRight className="w-2.5 h-2.5" />
                        Drop: {stage.drop_off_pct}%
                      </span>
                    )}
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      {/* Bottom Grid: Rep Leaderboard & Lead Acquisition Sources */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Rep Leaderboard (2 Cols) */}
        <div className="lg:col-span-2">
          <Card className="glass-card">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-base">Sales Rep Performance & Quota Attainment</CardTitle>
                  <CardDescription>Closed-won revenue against assigned quotas</CardDescription>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  leftIcon={<Download className="w-3.5 h-3.5" />}
                  onClick={() => handleExport('REP_PERFORMANCE', 'CSV')}
                >
                  Export Reps
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {top_reps.length === 0 ? (
                <div className="text-center py-10 text-xs text-slate-500">
                  <p>No active sales team members found.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {top_reps.map((rep) => (
                    <div
                      key={rep.user_id}
                      className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800/80 space-y-2"
                    >
                      <div className="flex justify-between items-center text-xs">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-full bg-brand-500/20 text-brand-300 border border-brand-500/30 flex items-center justify-center font-bold text-xs">
                            {rep.rep_name.charAt(0)}
                          </div>
                          <div>
                            <span className="font-bold text-slate-100">{rep.rep_name}</span>
                            <p className="text-[10px] text-slate-400 font-mono">
                              {rep.activities_count} activities • {rep.deals_won_count} won deals
                            </p>
                          </div>
                        </div>

                        <div className="text-right font-mono">
                          <span className="font-bold text-sm text-emerald-400">
                            ${rep.revenue_generated.toLocaleString()}
                          </span>
                          <span className="text-[10px] text-slate-400 block">
                            {rep.quota_attainment_pct}% of ${rep.quota_target.toLocaleString()}
                          </span>
                        </div>
                      </div>

                      {/* Quota Progress Bar */}
                      <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-emerald-500 to-cyan-400 rounded-full transition-all"
                          style={{ width: `${Math.min(100, rep.quota_attainment_pct)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Lead Sources Distribution (1 Col) */}
        <div className="lg:col-span-1">
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="text-base">Lead Acquisition Channels</CardTitle>
              <CardDescription>Volume and source mix across all channels</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {top_lead_sources.map((src, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center justify-between text-xs"
                >
                  <div className="flex items-center gap-2">
                    <Flame className="w-4 h-4 text-brand-400" />
                    <span className="font-semibold text-slate-200">{src.source}</span>
                  </div>
                  <span className="font-mono font-bold text-slate-100 bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
                    {src.count} leads
                  </span>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};
