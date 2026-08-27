import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { customerHealthService } from '../../services/customerHealthService';
import {
  HeartPulse,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/Card';
import { Spinner } from '../../components/ui/Spinner';

export const CustomerHealthRadarPage: React.FC = () => {
  const { data: records, isLoading } = useQuery({
    queryKey: ['customer-health-radar'],
    queryFn: () => customerHealthService.listRadar(),
  });

  const recordList = records || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
            <HeartPulse className="w-7 h-7 text-brand-400" />
            Customer Health & Churn Early Warning Radar
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Multi-dimensional health scoring based on license telemetry, support ticket urgency, and AI churn predictors
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[11px] font-mono text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20 flex items-center gap-1 font-bold">
            <CheckCircle2 className="w-3.5 h-3.5" /> AI Health Engine Live
          </span>
        </div>
      </div>

      {/* Health Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {isLoading ? (
          <div className="col-span-2 py-20 flex justify-center">
            <Spinner size="lg" className="text-brand-400" />
          </div>
        ) : (
          recordList.map((rec) => (
            <Card key={rec.id} className="glass-card flex flex-col justify-between">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-bold font-mono ${
                      rec.health_category === 'CHAMPION'
                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                        : rec.health_category === 'HEALTHY'
                        ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20'
                        : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                    }`}
                  >
                    {rec.health_category}
                  </span>
                  <span className="text-xl font-bold font-mono text-white">{rec.composite_health_score} / 100</span>
                </div>
                <CardTitle className="text-base mt-2">{rec.customer_name}</CardTitle>
                <CardDescription className="text-xs">
                  Utilization: {rec.license_utilization_pct}% • NPS: {rec.nps_score}/10 • Support Urgency: {rec.support_ticket_urgency}
                </CardDescription>
              </CardHeader>

              <CardContent className="space-y-3 pt-0 text-xs">
                {rec.risk_factors.length > 0 && (
                  <div className="space-y-1">
                    <span className="text-[10px] font-mono text-rose-400 font-bold block">Identified Churn Risk Signals:</span>
                    <div className="flex flex-wrap gap-1">
                      {rec.risk_factors.map((rf, idx) => (
                        <span key={idx} className="px-2 py-0.5 rounded bg-rose-500/10 text-rose-300 font-mono text-[10px] border border-rose-500/20">
                          {rf}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 space-y-1 font-sans">
                  <span className="text-[10px] font-bold font-mono text-brand-400 uppercase flex items-center gap-1">
                    <Sparkles className="w-3 h-3" /> Automated Retention Playbook:
                  </span>
                  <p className="text-xs text-slate-300 leading-relaxed">{rec.suggested_playbook_action}</p>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
};
