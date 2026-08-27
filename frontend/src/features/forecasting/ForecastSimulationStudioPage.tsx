import React, { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { forecastingService } from '../../services/forecastingService';
import { ScenarioSimulationResult } from '../../types/forecasting';
import {
  LineChart,
  Sliders,
  TrendingUp,
  Sparkles,
  ShieldAlert,
  ArrowUpRight,
  ArrowDownRight,
  CheckCircle2,
  RefreshCw,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Spinner } from '../../components/ui/Spinner';

export const ForecastSimulationStudioPage: React.FC = () => {
  const [winRateDelta, setWinRateDelta] = useState(10.0);
  const [dealSizeDelta, setDealSizeDelta] = useState(15.0);
  const [cycleDaysDelta, setCycleDaysDelta] = useState(-10.0);
  const [scenarioResult, setScenarioResult] = useState<ScenarioSimulationResult | null>(null);

  // 1. Fetch Studio Overview
  const { data: studio, isLoading, refetch } = useQuery({
    queryKey: ['forecasting-studio-data'],
    queryFn: () => forecastingService.getStudioData(),
  });

  // 2. Scenario Simulation Mutation
  const scenarioMutation = useMutation({
    mutationFn: () =>
      forecastingService.simulateScenario({
        win_rate_modifier_pct: winRateDelta,
        deal_size_modifier_pct: dealSizeDelta,
        cycle_days_modifier_pct: cycleDaysDelta,
      }),
    onSuccess: (data) => {
      setScenarioResult(data);
    },
  });

  if (isLoading || !studio) {
    return (
      <div className="py-24 flex flex-col items-center justify-center space-y-3">
        <Spinner size="lg" className="text-brand-400" />
        <p className="text-xs text-slate-400 font-mono">Running 1,000-Iteration Monte Carlo Revenue Simulation...</p>
      </div>
    );
  }

  const mc = studio.monte_carlo;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
            <LineChart className="w-7 h-7 text-brand-400" />
            AI Forecast Simulation & Anomaly Studio
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            1,000-iteration Monte Carlo revenue projections, interactive What-If scenario sandbox, and pipeline anomaly radar
          </p>
        </div>

        <Button
          variant="secondary"
          size="sm"
          onClick={() => refetch()}
          className="flex items-center gap-2"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Re-run Simulation</span>
        </Button>
      </div>

      {/* 4 Core Forecast KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="glass-card bg-gradient-to-br from-brand-950/20 via-slate-900 to-slate-900 border-brand-500/30">
          <CardContent className="p-4 space-y-1">
            <div className="flex items-center justify-between text-xs text-brand-300 font-medium">
              <span>Expected Forecast (P50)</span>
              <span className="px-1.5 py-0.5 rounded bg-brand-500/20 text-[10px] font-mono">Median</span>
            </div>
            <p className="text-2xl font-bold text-white tracking-tight">
              ${mc.expected_p50.toLocaleString()}
            </p>
            <p className="text-[10px] text-slate-400 font-mono">50% Probability Milestone</p>
          </CardContent>
        </Card>

        <Card className="glass-card bg-gradient-to-br from-amber-950/20 via-slate-900 to-slate-900 border-amber-500/30">
          <CardContent className="p-4 space-y-1">
            <div className="flex items-center justify-between text-xs text-amber-300 font-medium">
              <span>Conservative Target (P10)</span>
              <span className="px-1.5 py-0.5 rounded bg-amber-500/20 text-[10px] font-mono">Floor</span>
            </div>
            <p className="text-2xl font-bold text-amber-400 tracking-tight">
              ${mc.conservative_p10.toLocaleString()}
            </p>
            <p className="text-[10px] text-slate-400 font-mono">90% High-Confidence Baseline</p>
          </CardContent>
        </Card>

        <Card className="glass-card bg-gradient-to-br from-emerald-950/20 via-slate-900 to-slate-900 border-emerald-500/30">
          <CardContent className="p-4 space-y-1">
            <div className="flex items-center justify-between text-xs text-emerald-300 font-medium">
              <span>Optimistic Target (P90)</span>
              <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-[10px] font-mono">Upside</span>
            </div>
            <p className="text-2xl font-bold text-emerald-400 tracking-tight">
              ${mc.optimistic_p90.toLocaleString()}
            </p>
            <p className="text-[10px] text-slate-400 font-mono">10% Best-Case Execution</p>
          </CardContent>
        </Card>

        <Card className="glass-card bg-gradient-to-br from-cyan-950/20 via-slate-900 to-slate-900 border-cyan-500/30">
          <CardContent className="p-4 space-y-1">
            <div className="flex items-center justify-between text-xs text-cyan-300 font-medium">
              <span>Weighted Pipeline</span>
              <span className="px-1.5 py-0.5 rounded bg-cyan-500/20 text-[10px] font-mono">Prob. Sum</span>
            </div>
            <p className="text-2xl font-bold text-cyan-400 tracking-tight">
              ${mc.weighted_pipeline.toLocaleString()}
            </p>
            <p className="text-[10px] text-slate-400 font-mono">Open Total: ${mc.total_open_pipeline.toLocaleString()}</p>
          </CardContent>
        </Card>
      </div>

      {/* Monte Carlo 1,000-Iteration Histogram Visualizer */}
      <Card className="glass-card">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-base flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-brand-400" />
                Monte Carlo Revenue Probability Distribution (1,000 Stochastic Runs)
              </CardTitle>
              <CardDescription>
                Simulated quarter-end revenue frequency histogram across varying deal win combinations
              </CardDescription>
            </div>
            <div className="flex items-center gap-3 text-xs font-mono">
              <span className="flex items-center gap-1 text-amber-400">
                <span className="w-2 h-2 rounded-full bg-amber-400" /> P10: ${mc.conservative_p10.toLocaleString()}
              </span>
              <span className="flex items-center gap-1 text-brand-400 font-bold">
                <span className="w-2 h-2 rounded-full bg-brand-400" /> P50: ${mc.expected_p50.toLocaleString()}
              </span>
              <span className="flex items-center gap-1 text-emerald-400">
                <span className="w-2 h-2 rounded-full bg-emerald-400" /> P90: ${mc.optimistic_p90.toLocaleString()}
              </span>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-10 gap-2 h-44 items-end pt-6 px-2 bg-slate-950/60 rounded-xl border border-slate-800/80">
            {mc.distribution.map((bin, idx) => {
              const heightPct = Math.min(100, Math.max(8, (bin.frequency / 350) * 100));
              const isP50Range = idx === 4 || idx === 5;
              return (
                <div key={idx} className="flex flex-col items-center h-full justify-end group relative">
                  {/* Tooltip */}
                  <div className="absolute -top-10 opacity-0 group-hover:opacity-100 transition pointer-events-none bg-slate-900 border border-slate-700 px-2 py-1 rounded text-[10px] font-mono text-white whitespace-nowrap z-10">
                    {bin.bin_label}: {bin.frequency} runs ({bin.probability_pct}%)
                  </div>

                  <div
                    className={`w-full rounded-t-lg transition-all duration-300 ${
                      isP50Range
                        ? 'bg-gradient-to-t from-brand-600 to-brand-400 shadow-lg shadow-brand-500/20'
                        : 'bg-gradient-to-t from-slate-700 to-slate-500 group-hover:from-brand-500 group-hover:to-brand-300'
                    }`}
                    style={{ height: `${heightPct}%` }}
                  />
                  <span className="text-[9px] font-mono text-slate-400 truncate w-full text-center mt-2">
                    {bin.bin_label.split('-')[0]}
                  </span>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Two Column Layout: What-If Scenario Sandbox vs Pipeline Anomalies Radar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: What-If Sandbox (6 cols) */}
        <div className="lg:col-span-6 space-y-4">
          <Card className="glass-card">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Sliders className="w-4 h-4 text-brand-400" />
                Interactive "What-If" Scenario Modeling Sandbox
              </CardTitle>
              <CardDescription>
                Adjust growth parameters to simulate real-time ARR projections and deal velocity
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Slider 1: Win Rate */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-300 font-medium">Win Rate Improvement</span>
                  <span className="font-mono text-brand-300 font-bold">
                    {winRateDelta >= 0 ? `+${winRateDelta}%` : `${winRateDelta}%`}
                  </span>
                </div>
                <input
                  type="range"
                  min="-30"
                  max="30"
                  step="5"
                  value={winRateDelta}
                  onChange={(e) => setWinRateDelta(parseFloat(e.target.value))}
                  className="w-full accent-brand-500 cursor-pointer"
                />
              </div>

              {/* Slider 2: Deal Size */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-300 font-medium">Average Deal Size Expansion</span>
                  <span className="font-mono text-emerald-300 font-bold">
                    {dealSizeDelta >= 0 ? `+${dealSizeDelta}%` : `${dealSizeDelta}%`}
                  </span>
                </div>
                <input
                  type="range"
                  min="-30"
                  max="40"
                  step="5"
                  value={dealSizeDelta}
                  onChange={(e) => setDealSizeDelta(parseFloat(e.target.value))}
                  className="w-full accent-emerald-500 cursor-pointer"
                />
              </div>

              {/* Slider 3: Cycle Days */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-300 font-medium">Sales Cycle Compression</span>
                  <span className="font-mono text-cyan-300 font-bold">
                    {cycleDaysDelta <= 0 ? `${cycleDaysDelta}% (Faster)` : `+${cycleDaysDelta}% (Slower)`}
                  </span>
                </div>
                <input
                  type="range"
                  min="-30"
                  max="30"
                  step="5"
                  value={cycleDaysDelta}
                  onChange={(e) => setCycleDaysDelta(parseFloat(e.target.value))}
                  className="w-full accent-cyan-500 cursor-pointer"
                />
              </div>

              <Button
                variant="primary"
                size="sm"
                onClick={() => scenarioMutation.mutate()}
                disabled={scenarioMutation.isPending}
                className="w-full flex items-center justify-center gap-2"
              >
                {scenarioMutation.isPending ? <Spinner size="sm" /> : <Sparkles className="w-3.5 h-3.5" />}
                <span>Calculate Scenario Outcome</span>
              </Button>

              {/* Simulation Result Callout */}
              {scenarioResult && (
                <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 space-y-2.5 text-xs animate-in fade-in duration-150">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400 font-medium">Projected Simulated Forecast</span>
                    <span className="font-mono font-bold text-base text-white">
                      ${scenarioResult.simulated_forecast.toLocaleString()}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-[11px] font-mono">
                    <span className="text-slate-500">Projected ARR Delta:</span>
                    <span
                      className={`flex items-center gap-1 font-bold ${
                        scenarioResult.forecast_delta >= 0 ? 'text-emerald-400' : 'text-rose-400'
                      }`}
                    >
                      {scenarioResult.forecast_delta >= 0 ? <ArrowUpRight className="w-3.5 h-3.5" /> : <ArrowDownRight className="w-3.5 h-3.5" />}
                      ${Math.abs(scenarioResult.forecast_delta).toLocaleString()} ({scenarioResult.forecast_delta_pct >= 0 ? '+' : ''}
                      {scenarioResult.forecast_delta_pct}%)
                    </span>
                  </div>

                  <div className="space-y-1 pt-1 border-t border-slate-800 text-[11px] text-slate-300">
                    {scenarioResult.insights.map((ins, i) => (
                      <p key={i} className="flex items-start gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-brand-400 shrink-0 mt-0.5" />
                        <span>{ins}</span>
                      </p>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Pipeline Anomalies & Early Warning (6 cols) */}
        <div className="lg:col-span-6 space-y-4">
          <Card className="glass-card">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-rose-400" />
                Pipeline Anomaly & Risk Detection Radar
              </CardTitle>
              <CardDescription>
                Automated detection of stalled mega-deals, steep discounting, and velocity drops
              </CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y divide-slate-800/60 max-h-[380px] overflow-y-auto">
                {studio.anomalies.map((anom) => (
                  <div key={anom.id} className="p-4 space-y-1.5 hover:bg-slate-850/40 transition">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs text-slate-100">{anom.entity_title}</span>
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                          anom.severity === 'CRITICAL'
                            ? 'bg-rose-500/20 text-rose-300 border-rose-500/30'
                            : anom.severity === 'WARNING'
                            ? 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                            : 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30'
                        }`}
                      >
                        {anom.severity}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400">{anom.description}</p>
                    <div className="text-[10px] text-brand-300 flex items-center gap-1 font-mono pt-1">
                      <span>Remediation: {anom.recommended_remediation}</span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Executive AI Briefing & Narrative Insights */}
      <Card className="glass-card">
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-brand-400" />
            Executive AI Narrative Briefing
          </CardTitle>
          <CardDescription>Synthesized pipeline health conclusions for leadership</CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {studio.executive_insights.map((ins, idx) => (
            <div key={idx} className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800 space-y-1.5">
              <span className="text-[10px] font-bold text-brand-400 uppercase tracking-wider font-mono">
                {ins.category}
              </span>
              <h4 className="text-xs font-bold text-white">{ins.headline}</h4>
              <p className="text-[11px] text-slate-400 leading-relaxed">{ins.details}</p>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
};
