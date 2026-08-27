import React from 'react';
import {
  Presentation,
  ArrowUpRight,
  Download,
  Sparkles,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';

interface WaterfallItem {
  stage: string;
  amount: number;
  type: 'base' | 'positive' | 'negative' | 'total';
}

const WATERFALL: WaterfallItem[] = [
  { stage: 'Starting Q3 ARR', amount: 10450000, type: 'base' },
  { stage: 'New Logo Bookings', amount: 1850000, type: 'positive' },
  { stage: 'Net Expansion (Upsells)', amount: 620000, type: 'positive' },
  { stage: 'Contraction / Downgrades', amount: -140000, type: 'negative' },
  { stage: 'Gross Churn', amount: -180000, type: 'negative' },
  { stage: 'Ending Q3 ARR', amount: 12600000, type: 'total' },
];

export const ExecutiveBriefingRoomPage: React.FC = () => {

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
            <Presentation className="w-7 h-7 text-brand-400" />
            Executive Briefing Room & Board-Ready QBR Studio
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Board of Directors financial deck summary, ARR revenue bridge waterfall, sales cohort velocity, and forward plan
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => window.print()}
            className="flex items-center gap-1.5 text-xs text-brand-300"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export QBR PDF Deck</span>
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card className="glass-card">
          <CardContent className="p-4">
            <span className="text-[10px] text-slate-400 font-medium">Forward ARR</span>
            <p className="text-2xl font-bold text-white font-mono mt-1">$12.60M</p>
            <span className="text-[10px] text-emerald-400 font-bold flex items-center gap-0.5 mt-0.5">
              <ArrowUpRight className="w-3 h-3" /> +20.5% QoQ
            </span>
          </CardContent>
        </Card>

        <Card className="glass-card">
          <CardContent className="p-4">
            <span className="text-[10px] text-slate-400 font-medium">Net Retention (NRR)</span>
            <p className="text-2xl font-bold text-cyan-400 font-mono mt-1">124.2%</p>
            <span className="text-[10px] text-slate-400 mt-0.5">Top 5% SaaS Benchmark</span>
          </CardContent>
        </Card>

        <Card className="glass-card">
          <CardContent className="p-4">
            <span className="text-[10px] text-slate-400 font-medium">Rule of 40 Score</span>
            <p className="text-2xl font-bold text-emerald-400 font-mono mt-1">56.2%</p>
            <span className="text-[10px] text-emerald-400 font-bold mt-0.5">High Efficiency</span>
          </CardContent>
        </Card>

        <Card className="glass-card">
          <CardContent className="p-4">
            <span className="text-[10px] text-slate-400 font-medium">Sales Quota Attainment</span>
            <p className="text-2xl font-bold text-brand-400 font-mono mt-1">104.8%</p>
            <span className="text-[10px] text-slate-400 mt-0.5">18 of 22 Reps Qualified</span>
          </CardContent>
        </Card>
      </div>

      {/* ARR Bridge Waterfall */}
      <Card className="glass-card">
        <CardHeader className="pb-3 border-b border-slate-800 bg-slate-950/40">
          <CardTitle className="text-base">Quarterly ARR Bridge & Revenue Waterfall</CardTitle>
          <CardDescription>Visual accounting reconciliation of forward annual recurring revenue movements</CardDescription>
        </CardHeader>

        <CardContent className="p-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-6 gap-3">
            {WATERFALL.map((w, idx) => (
              <div
                key={idx}
                className={`p-3.5 rounded-xl border font-mono space-y-1.5 ${
                  w.type === 'total'
                    ? 'bg-brand-950/40 border-brand-500/50'
                    : w.type === 'positive'
                    ? 'bg-emerald-950/20 border-emerald-500/30'
                    : w.type === 'negative'
                    ? 'bg-rose-950/20 border-rose-500/30'
                    : 'bg-slate-950 border-slate-800'
                }`}
              >
                <span className="text-[10px] text-slate-400 font-sans block truncate">{w.stage}</span>
                <p
                  className={`text-base font-bold ${
                    w.type === 'positive'
                      ? 'text-emerald-400'
                      : w.type === 'negative'
                      ? 'text-rose-400'
                      : 'text-white'
                  }`}
                >
                  {w.amount > 0 && w.type === 'positive' ? `+$${(w.amount / 1000000).toFixed(2)}M` : `$${(Math.abs(w.amount) / 1000000).toFixed(2)}M`}
                </p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Executive Commentary */}
      <Card className="glass-card">
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-brand-400" />
            Executive Synthesis & Strategic Guidance
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-xs leading-relaxed text-slate-300">
          <p>
            NexusCRM completed Q3 with strong pipeline momentum, driven by rapid enterprise adoption of our CPQ rules engine and multi-currency pricebooks. The introduction of real-time deal war rooms and AI deal scoring increased average win-rates across North American enterprise accounts by 14.2%.
          </p>
          <p>
            For Q4, the sales organization will prioritize Tier-1 Financial Services displacements and expansion within existing Fortune 500 installed bases, supported by automated SCIM directory provisioning and white-label multi-tenancy.
          </p>
        </CardContent>
      </Card>
    </div>
  );
};
