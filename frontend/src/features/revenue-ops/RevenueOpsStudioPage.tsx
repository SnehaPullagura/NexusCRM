import React, { useState } from 'react';
import {
  TrendingUp,
  Layers,
  ArrowUpRight,
  Sliders,
  CheckCircle2,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/Card';

interface CohortData {
  cohort: string;
  m0: number;
  m3: number;
  m6: number;
  m9: number;
  m12: number;
}

const SAMPLE_COHORTS: CohortData[] = [
  { cohort: 'Q1-2025', m0: 100, m3: 108, m6: 114, m9: 122, m12: 134 },
  { cohort: 'Q2-2025', m0: 100, m3: 105, m6: 112, m9: 120, m12: 128 },
  { cohort: 'Q3-2025', m0: 100, m3: 106, m6: 118, m9: 126, m12: 136 },
  { cohort: 'Q4-2025', m0: 100, m3: 110, m6: 122, m9: 130, m12: 142 },
  { cohort: 'Q1-2026', m0: 100, m3: 112, m6: 125, m9: 135, m12: 148 },
];

export const RevenueOpsStudioPage: React.FC = () => {
  // Scenario Modeler States
  const [churnRate, setChurnRate] = useState(3.5);
  const [expansionRate, setExpansionRate] = useState(18.0);
  const [salesEfficiency, setSalesEfficiency] = useState(1.4);
  const [currentArr] = useState(4850000);

  const projectedArr = currentArr * (1 + (expansionRate - churnRate) / 100.0) * salesEfficiency;
  const nrrScore = 100 + (expansionRate - churnRate);
  const ruleOf40 = expansionRate + 28.5; // Growth rate + EBITDA margin %

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
            <TrendingUp className="w-7 h-7 text-brand-400" />
            Revenue Operations (RevOps) & SaaS Unit Economics
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Real-time cohort net retention (NRR), CAC payback modeling, Rule of 40 score, and forward ARR forecasting
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[11px] font-mono text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/20 flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5" />
            Rule of 40 Score: {ruleOf40.toFixed(1)}% (Top Quartile)
          </span>
        </div>
      </div>

      {/* SaaS Core KPIs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card className="glass-card">
          <CardContent className="p-4">
            <span className="text-[10px] text-slate-400 font-medium">Net Revenue Retention (NRR)</span>
            <p className="text-2xl font-bold text-emerald-400 font-mono mt-1">{nrrScore.toFixed(1)}%</p>
            <span className="text-[10px] text-slate-500 flex items-center gap-1 mt-1">
              <ArrowUpRight className="w-3 h-3 text-emerald-400" /> +4.2% YoY Expansion
            </span>
          </CardContent>
        </Card>

        <Card className="glass-card">
          <CardContent className="p-4">
            <span className="text-[10px] text-slate-400 font-medium">CAC Payback Period</span>
            <p className="text-2xl font-bold text-cyan-400 font-mono mt-1">8.2 Months</p>
            <span className="text-[10px] text-slate-500 flex items-center gap-1 mt-1">
              <CheckCircle2 className="w-3 h-3 text-cyan-400" /> Best-in-Class &lt; 12 mo
            </span>
          </CardContent>
        </Card>

        <Card className="glass-card">
          <CardContent className="p-4">
            <span className="text-[10px] text-slate-400 font-medium">LTV / CAC Ratio</span>
            <p className="text-2xl font-bold text-purple-400 font-mono mt-1">5.8x</p>
            <span className="text-[10px] text-slate-500 flex items-center gap-1 mt-1">
              <CheckCircle2 className="w-3 h-3 text-purple-400" /> Target &gt; 3.0x
            </span>
          </CardContent>
        </Card>

        <Card className="glass-card">
          <CardContent className="p-4">
            <span className="text-[10px] text-slate-400 font-medium">Gross Margin %</span>
            <p className="text-2xl font-bold text-brand-400 font-mono mt-1">84.2%</p>
            <span className="text-[10px] text-slate-500 flex items-center gap-1 mt-1">
              Pure SaaS Infrastructure
            </span>
          </CardContent>
        </Card>
      </div>

      {/* Cohort Retention Heatmap */}
      <Card className="glass-card">
        <CardHeader className="pb-3 border-b border-slate-800 bg-slate-950/40">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-base flex items-center gap-2">
                <Layers className="w-4 h-4 text-brand-400" />
                Quarterly Customer Cohort Net ARR Retention (%)
              </CardTitle>
              <CardDescription>Accounts expansion index normalized to baseline 100% at onboarding</CardDescription>
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950/60 text-slate-400 font-mono border-b border-slate-800">
                <tr>
                  <th className="py-3 px-4">Cohort</th>
                  <th className="py-3 px-4">Month 0</th>
                  <th className="py-3 px-4">Month 3</th>
                  <th className="py-3 px-4">Month 6</th>
                  <th className="py-3 px-4">Month 9</th>
                  <th className="py-3 px-4">Month 12</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {SAMPLE_COHORTS.map((c) => (
                  <tr key={c.cohort} className="hover:bg-slate-850/40 transition">
                    <td className="py-3 px-4 font-bold text-white font-mono">{c.cohort}</td>
                    <td className="py-3 px-4 font-mono text-slate-400">{c.m0}%</td>
                    <td className="py-3 px-4 font-mono text-emerald-400/80 bg-emerald-950/10 font-bold">{c.m3}%</td>
                    <td className="py-3 px-4 font-mono text-emerald-400 bg-emerald-950/20 font-bold">{c.m6}%</td>
                    <td className="py-3 px-4 font-mono text-emerald-300 bg-emerald-950/30 font-bold">{c.m9}%</td>
                    <td className="py-3 px-4 font-mono text-emerald-200 bg-emerald-950/40 font-bold">{c.m12}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Scenario Modeler */}
      <Card className="glass-card">
        <CardHeader className="pb-3 border-b border-slate-800 bg-slate-950/40">
          <div className="flex items-center gap-2">
            <Sliders className="w-4 h-4 text-brand-400" />
            <CardTitle className="text-sm">Dynamic Forward ARR Scenario Modeler</CardTitle>
          </div>
        </CardHeader>

        <CardContent className="p-5 space-y-5 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div>
              <div className="flex justify-between text-slate-300 mb-1">
                <span>Annual Gross Logo Churn Rate:</span>
                <span className="font-mono text-rose-400 font-bold">{churnRate}%</span>
              </div>
              <input
                type="range"
                min="1"
                max="15"
                step="0.5"
                value={churnRate}
                onChange={(e) => setChurnRate(parseFloat(e.target.value))}
                className="w-full accent-rose-500"
              />
            </div>

            <div>
              <div className="flex justify-between text-slate-300 mb-1">
                <span>Account Expansion / Upsell Rate:</span>
                <span className="font-mono text-emerald-400 font-bold">{expansionRate}%</span>
              </div>
              <input
                type="range"
                min="5"
                max="35"
                step="0.5"
                value={expansionRate}
                onChange={(e) => setExpansionRate(parseFloat(e.target.value))}
                className="w-full accent-emerald-500"
              />
            </div>

            <div>
              <div className="flex justify-between text-slate-300 mb-1">
                <span>Magic Number Sales Efficiency:</span>
                <span className="font-mono text-brand-300 font-bold">{salesEfficiency}x</span>
              </div>
              <input
                type="range"
                min="0.5"
                max="2.5"
                step="0.1"
                value={salesEfficiency}
                onChange={(e) => setSalesEfficiency(parseFloat(e.target.value))}
                className="w-full accent-brand-500"
              />
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <span className="text-slate-400 text-[11px]">Current Baseline ARR:</span>
              <p className="text-xl font-bold text-white font-mono mt-0.5">
                ${(currentArr / 1000000).toFixed(2)}M
              </p>
            </div>

            <div className="sm:text-right">
              <span className="text-emerald-400 text-[11px] font-bold">Projected 12-Month ARR Runway:</span>
              <p className="text-2xl font-bold text-emerald-400 font-mono mt-0.5">
                ${(projectedArr / 1000000).toFixed(2)}M
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
