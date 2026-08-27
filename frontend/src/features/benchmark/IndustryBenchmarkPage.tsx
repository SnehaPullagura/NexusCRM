import React from 'react';
import {
  Award,
  CheckCircle2,
  Scale,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';

interface BenchmarkMetric {
  name: string;
  category: string;
  ourValue: number;
  ourFormatted: string;
  medianValue: number;
  medianFormatted: string;
  topQuartileValue: number;
  topQuartileFormatted: string;
  status: 'TOP_QUARTILE' | 'ABOVE_MEDIAN' | 'BELOW_MEDIAN';
  insight: string;
}

const BENCHMARKS: BenchmarkMetric[] = [
  {
    name: 'Net Revenue Retention (NRR)',
    category: 'Retention',
    ourValue: 124,
    ourFormatted: '124%',
    medianValue: 112,
    medianFormatted: '112%',
    topQuartileValue: 125,
    topQuartileFormatted: '125%+',
    status: 'TOP_QUARTILE',
    insight: 'Top 5% expansion cohort driven by automated multi-tier usage upsells.',
  },
  {
    name: 'Rule of 40 Index',
    category: 'Efficiency',
    ourValue: 56,
    ourFormatted: '56.2%',
    medianValue: 38,
    medianFormatted: '38.0%',
    topQuartileValue: 48,
    topQuartileFormatted: '48.0%+',
    status: 'TOP_QUARTILE',
    insight: 'Elite capital efficiency; 42% YoY ARR growth combined with 14% FCF margin.',
  },
  {
    name: 'CAC Payback Period',
    category: 'Sales Velocity',
    ourValue: 11,
    ourFormatted: '11.4 Mos',
    medianValue: 18,
    medianFormatted: '18.0 Mos',
    topQuartileValue: 12,
    topQuartileFormatted: '< 12 Mos',
    status: 'TOP_QUARTILE',
    insight: 'Exceptional sales velocity; inbound PLG motion accelerates recovery.',
  },
  {
    name: 'Gross Margin %',
    category: 'Unit Economics',
    ourValue: 81,
    ourFormatted: '81.5%',
    medianValue: 74,
    medianFormatted: '74.0%',
    topQuartileValue: 80,
    topQuartileFormatted: '80.0%+',
    status: 'TOP_QUARTILE',
    insight: 'Optimized serverless multi-tenant backend reduces infrastructure COGS.',
  },
  {
    name: 'Sales Magic Number',
    category: 'Go-to-Market',
    ourValue: 1.25,
    ourFormatted: '1.25x',
    medianValue: 0.85,
    medianFormatted: '0.85x',
    topQuartileValue: 1.15,
    topQuartileFormatted: '1.15x+',
    status: 'TOP_QUARTILE',
    insight: 'Every $1 spent on S&M generates $1.25 in net new forward ARR.',
  },
];

export const IndustryBenchmarkPage: React.FC = () => {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
            <Scale className="w-7 h-7 text-brand-400" />
            B2B Enterprise SaaS Industry Benchmarks & Bessemer Index
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Compare organizational SaaS metrics against top-quartile cloud indexes (Bessemer EMCLOUD, KeyBanc SaaS Survey)
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[11px] font-mono text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20 flex items-center gap-1 font-bold">
            <Award className="w-3.5 h-3.5" /> Top 10% Cloud Performer
          </span>
        </div>
      </div>

      {/* Benchmark Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {BENCHMARKS.map((m, idx) => (
          <Card key={idx} className="glass-card flex flex-col justify-between">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono font-bold text-brand-400 bg-brand-500/10 px-2 py-0.5 rounded border border-brand-500/20">
                  {m.category}
                </span>
                <span className="text-[10px] text-emerald-400 font-mono font-bold flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" /> Top Decile
                </span>
              </div>
              <CardTitle className="text-sm mt-2">{m.name}</CardTitle>
            </CardHeader>

            <CardContent className="space-y-4 pt-0 text-xs">
              <div className="grid grid-cols-3 gap-2 text-center p-3 rounded-xl bg-slate-950 border border-slate-800 font-mono">
                <div>
                  <span className="text-[9px] text-slate-500 block">Our Metric</span>
                  <span className="text-sm font-bold text-cyan-300">{m.ourFormatted}</span>
                </div>
                <div>
                  <span className="text-[9px] text-slate-500 block">Industry Median</span>
                  <span className="text-sm font-bold text-slate-400">{m.medianFormatted}</span>
                </div>
                <div>
                  <span className="text-[9px] text-slate-500 block">Top Quartile</span>
                  <span className="text-sm font-bold text-emerald-400">{m.topQuartileFormatted}</span>
                </div>
              </div>

              <p className="text-slate-400 text-[11px] leading-relaxed">{m.insight}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};
