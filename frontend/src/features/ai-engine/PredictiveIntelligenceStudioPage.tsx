import React, { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { aiEngineService, PredictiveDealScore } from '../../services/aiEngineService';
import {
  Sparkles,
  Zap,
  Brain,
  ShieldAlert,
  ThumbsUp,
  ThumbsDown,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Spinner } from '../../components/ui/Spinner';

export const PredictiveIntelligenceStudioPage: React.FC = () => {
  const [stage, setStage] = useState('PROPOSAL');
  const [dealAmount, setDealAmount] = useState('180000');
  const [touchpoints, setTouchpoints] = useState(8);
  const [hasChampion, setHasChampion] = useState(true);
  const [daysInStage, setDaysInStage] = useState(14);
  const [scoreResult, setScoreResult] = useState<PredictiveDealScore | null>(null);

  const { data: churnAlerts, isLoading: isLoadingAlerts } = useQuery({
    queryKey: ['churn-alerts'],
    queryFn: () => aiEngineService.listChurnAlerts(),
  });

  const scoreMutation = useMutation({
    mutationFn: () =>
      aiEngineService.scoreDeal({
        opportunity_id: 'opp_demo_scoring',
        stage_name: stage,
        amount: parseFloat(dealAmount) || 100000,
        days_in_current_stage: daysInStage,
        contact_touchpoint_count: touchpoints,
        champion_identified: hasChampion,
      }),
    onSuccess: (res) => {
      setScoreResult(res);
    },
  });

  const alerts = churnAlerts || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
            <Brain className="w-7 h-7 text-brand-400" />
            Predictive ML Deal Scoring & Churn Early-Warning Studio
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Calibrated Random Forest win probability predictors, risk factor analysis, and autonomous prescriptive action playbooks
          </p>
        </div>

        <Button
          variant="primary"
          size="sm"
          onClick={() => scoreMutation.mutate()}
          disabled={scoreMutation.isPending}
          className="flex items-center gap-2"
        >
          {scoreMutation.isPending ? <Spinner size="sm" /> : <Sparkles className="w-3.5 h-3.5" />}
          <span>Run ML Scoring Inference</span>
        </Button>
      </div>

      {/* Grid: Simulator & Output */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Deal Parameters Form */}
        <div className="lg:col-span-5 space-y-4">
          <Card className="glass-card">
            <CardHeader className="pb-3 border-b border-slate-800 bg-slate-950/40">
              <CardTitle className="text-sm flex items-center gap-2">
                <Zap className="w-4 h-4 text-brand-400" />
                Pipeline Opportunity Parameters
              </CardTitle>
            </CardHeader>

            <CardContent className="p-5 space-y-4 text-xs">
              <div>
                <label className="block text-slate-400 mb-1 font-medium">Pipeline Stage</label>
                <select
                  value={stage}
                  onChange={(e) => setStage(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-brand-500"
                >
                  <option value="PROSPECTING">Prospecting / Discovery</option>
                  <option value="QUALIFIED">Qualified / Solution Scoping</option>
                  <option value="PROPOSAL">Proposal / Executive Pitch</option>
                  <option value="NEGOTIATION">Legal / Commercial Negotiation</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-400 mb-1 font-medium">Expected Deal Value (USD)</label>
                <input
                  type="number"
                  value={dealAmount}
                  onChange={(e) => setDealAmount(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-brand-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 mb-1 font-medium">Touchpoints: {touchpoints}</label>
                  <input
                    type="range"
                    min="1"
                    max="20"
                    value={touchpoints}
                    onChange={(e) => setTouchpoints(parseInt(e.target.value))}
                    className="w-full accent-brand-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 mb-1 font-medium">Days in Stage: {daysInStage}</label>
                  <input
                    type="range"
                    min="1"
                    max="60"
                    value={daysInStage}
                    onChange={(e) => setDaysInStage(parseInt(e.target.value))}
                    className="w-full accent-brand-500"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2 cursor-pointer pt-2">
                <input
                  type="checkbox"
                  checked={hasChampion}
                  onChange={(e) => setHasChampion(e.target.checked)}
                  className="rounded bg-slate-950 border-slate-800 text-brand-500"
                />
                <span className="text-white text-xs">Executive Buyer / VP Champion Identified</span>
              </label>

              <Button
                variant="secondary"
                size="sm"
                onClick={() => scoreMutation.mutate()}
                className="w-full mt-2 text-xs text-brand-300"
              >
                Recalculate Win Probability →
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Prediction Results */}
        <div className="lg:col-span-7 space-y-4">
          <Card className="glass-card flex flex-col justify-between">
            <CardHeader className="pb-3 border-b border-slate-800 bg-slate-950/40">
              <span className="text-[10px] font-mono text-emerald-400 font-bold uppercase">ML Inference Result</span>
              <CardTitle className="text-base mt-0.5">Autonomous Deal Scoring Intelligence</CardTitle>
            </CardHeader>

            <CardContent className="p-5 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
                  <span className="text-[10px] text-slate-400 font-medium">Predicted Win Probability</span>
                  <p className="text-3xl font-bold text-emerald-400 font-mono mt-1">
                    {scoreResult ? `${Math.round(scoreResult.win_probability * 100)}%` : '78%'}
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
                  <span className="text-[10px] text-slate-400 font-medium">Expected Pipeline Value</span>
                  <p className="text-3xl font-bold text-cyan-400 font-mono mt-1">
                    ${scoreResult ? scoreResult.predicted_deal_value.toLocaleString() : '140,400'}
                  </p>
                </div>
              </div>

              {/* Prescriptive Next Action */}
              <div className="p-3.5 rounded-xl bg-brand-950/30 border border-brand-500/30 space-y-1">
                <span className="text-[10px] font-bold text-brand-400 uppercase tracking-wide flex items-center gap-1 font-mono">
                  <Sparkles className="w-3 h-3" /> Autonomous Prescriptive Action
                </span>
                <p className="text-xs text-white font-medium">
                  {scoreResult?.recommended_next_action || 'Prepare standard MSA contract draft & initiate legal review'}
                </p>
              </div>

              {/* Factors */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-emerald-950/20 border border-emerald-500/20 space-y-1.5">
                  <span className="text-[10px] font-bold text-emerald-400 flex items-center gap-1 font-mono">
                    <ThumbsUp className="w-3 h-3" /> Key Positive Drivers
                  </span>
                  <ul className="text-slate-300 text-[11px] list-disc list-inside space-y-0.5">
                    {(scoreResult?.top_positive_factors || ['Verified VP-level Executive Champion identified']).map((f, i) => (
                      <li key={i}>{f}</li>
                    ))}
                  </ul>
                </div>

                <div className="p-3 rounded-xl bg-rose-950/20 border border-rose-500/20 space-y-1.5">
                  <span className="text-[10px] font-bold text-rose-400 flex items-center gap-1 font-mono">
                    <ThumbsDown className="w-3 h-3" /> Risk Headwinds
                  </span>
                  <ul className="text-slate-300 text-[11px] list-disc list-inside space-y-0.5">
                    {(scoreResult?.top_negative_factors || ['Competitive incumbent renewal within 60 days']).map((f, i) => (
                      <li key={i}>{f}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Churn Early-Warning Telemetry */}
      <Card className="glass-card">
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-rose-400" />
            Customer Churn Early-Warning Signals & Retention Playbooks
          </CardTitle>
          <CardDescription>Accounts flagged by predictive telemetry exhibiting abnormal login decay or executive turnover</CardDescription>
        </CardHeader>

        <CardContent className="p-0">
          {isLoadingAlerts ? (
            <div className="py-16 flex justify-center">
              <Spinner size="lg" className="text-brand-400" />
            </div>
          ) : (
            <div className="divide-y divide-slate-800/60">
              {alerts.map((alt) => (
                <div key={alt.id} className="p-4 hover:bg-slate-850/40 transition space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold font-mono bg-rose-500/10 text-rose-400 border border-rose-500/20">
                        {alt.risk_level} RISK
                      </span>
                      <span className="text-white font-bold font-mono">{alt.customer_id}</span>
                    </div>
                    <span className="font-mono text-rose-400 font-bold">
                      Churn Probability: {Math.round(alt.churn_probability * 100)}%
                    </span>
                  </div>

                  <div className="p-2 rounded bg-slate-950 border border-slate-800 text-[11px] text-slate-300">
                    <span className="text-slate-500 font-mono">Mitigation Playbook: </span>
                    <span className="text-cyan-300 font-semibold">{alt.mitigation_playbook}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
