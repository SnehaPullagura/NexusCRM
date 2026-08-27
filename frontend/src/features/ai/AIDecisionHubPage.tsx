import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { aiService } from '../../services/aiService';
import {
  Brain,
  Sparkles,
  TrendingUp,
  AlertTriangle,
  RefreshCw,
  Award,
  Zap,
  CheckCircle2,
  AlertCircle,
  Activity,
  BarChart3,
  ShieldAlert,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Spinner } from '../../components/ui/Spinner';

export const AIDecisionHubPage: React.FC = () => {
  const queryClient = useQueryClient();
  const [retrainSuccess, setRetrainSuccess] = useState(false);

  // 1. Fetch AI Hub Overview
  const { data: hub, isLoading } = useQuery({
    queryKey: ['ai-intelligence-overview'],
    queryFn: () => aiService.getOverview(),
  });

  // 2. Retrain Mutation
  const retrainMutation = useMutation({
    mutationFn: () => aiService.retrainModels(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['ai-intelligence-overview'] });
      setRetrainSuccess(true);
      setTimeout(() => setRetrainSuccess(false), 4000);
    },
  });

  if (isLoading || !hub) {
    return (
      <div className="py-24 flex flex-col items-center justify-center space-y-3">
        <Spinner size="lg" className="text-brand-400" />
        <p className="text-xs text-slate-400 font-mono">Loading AI Machine Learning Models...</p>
      </div>
    );
  }

  const getGradeBadge = (grade: string) => {
    switch (grade) {
      case 'A':
        return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30';
      case 'B':
        return 'bg-brand-500/20 text-brand-300 border-brand-500/30';
      case 'C':
        return 'bg-amber-500/20 text-amber-300 border-amber-500/30';
      default:
        return 'bg-slate-800 text-slate-400 border-slate-700';
    }
  };

  const getRiskBadge = (risk: string) => {
    switch (risk) {
      case 'LOW':
        return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30';
      case 'MEDIUM':
        return 'bg-amber-500/20 text-amber-300 border-amber-500/30';
      case 'HIGH':
        return 'bg-orange-500/20 text-orange-300 border-orange-500/30';
      default:
        return 'bg-rose-500/20 text-rose-300 border-rose-500/30';
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
            <Brain className="w-7 h-7 text-brand-400 animate-pulse" />
            AI Decision Support & Predictive ML Hub
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Predictive lead qualification, deal win probability modeling, explainable drivers, and automated model retraining
          </p>
        </div>

        <div className="flex items-center gap-3">
          {retrainSuccess && (
            <span className="flex items-center gap-1.5 text-xs text-emerald-400 bg-emerald-500/10 px-3 py-1.5 rounded-lg border border-emerald-500/20">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Models Retrained!
            </span>
          )}
          <Button
            variant="secondary"
            size="sm"
            onClick={() => retrainMutation.mutate()}
            disabled={retrainMutation.isPending}
            className="flex items-center gap-2"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${retrainMutation.isPending ? 'animate-spin' : ''}`} />
            <span>{retrainMutation.isPending ? 'Retraining ML Models...' : 'Retrain Pipeline Models'}</span>
          </Button>
        </div>
      </div>

      {/* 4 Core AI Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="glass-card bg-gradient-to-br from-brand-950/20 via-slate-900 to-slate-900">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-brand-500/20 border border-brand-500/30 text-brand-300">
              <Zap className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs text-slate-400 font-medium">Model AUC-ROC Score</span>
              <p className="text-xl font-bold text-white tracking-tight">
                {(hub.lead_scoring_model.accuracy_auc_roc * 100).toFixed(1)}%
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card bg-gradient-to-br from-emerald-950/20 via-slate-900 to-slate-900">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-emerald-500/20 border border-emerald-500/30 text-emerald-300">
              <TrendingUp className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs text-slate-400 font-medium">High Probability Deals</span>
              <p className="text-xl font-bold text-emerald-400 tracking-tight">
                ${hub.high_probability_deals_value.toLocaleString()}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card bg-gradient-to-br from-rose-950/20 via-slate-900 to-slate-900">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-rose-500/20 border border-rose-500/30 text-rose-300">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs text-slate-400 font-medium">At-Risk Pipeline Deals</span>
              <p className="text-xl font-bold text-rose-400 tracking-tight">
                {hub.at_risk_deals_count} <span className="text-xs text-slate-400 font-normal">Deals</span>
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card bg-gradient-to-br from-cyan-950/20 via-slate-900 to-slate-900">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-cyan-500/20 border border-cyan-500/30 text-cyan-300">
              <Activity className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs text-slate-400 font-medium">Training Samples</span>
              <p className="text-xl font-bold text-white tracking-tight">
                {hub.lead_scoring_model.total_training_samples + hub.deal_win_model.total_training_samples}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Two Column Layout: Model Registry & Feature Weights vs Predictive Lead Leaderboard */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: ML Model Registry (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          <Card className="glass-card">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Brain className="w-4 h-4 text-brand-400" />
                Active Model Registry
              </CardTitle>
              <CardDescription>Scikit-learn classification & regression models</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Lead Model */}
              <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white">{hub.lead_scoring_model.model_name}</span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-brand-500/20 text-brand-300 border border-brand-500/30">
                    {hub.lead_scoring_model.version}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400">{hub.lead_scoring_model.algorithm}</p>
                <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-800 text-[10px] font-mono">
                  <div>
                    <span className="text-slate-500 block">AUC-ROC</span>
                    <span className="text-emerald-400 font-bold">{(hub.lead_scoring_model.accuracy_auc_roc * 100).toFixed(1)}%</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Precision</span>
                    <span className="text-slate-200 font-bold">{(hub.lead_scoring_model.precision * 100).toFixed(1)}%</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Recall</span>
                    <span className="text-slate-200 font-bold">{(hub.lead_scoring_model.recall * 100).toFixed(1)}%</span>
                  </div>
                </div>
              </div>

              {/* Deal Win Model */}
              <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white">{hub.deal_win_model.model_name}</span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-purple-500/20 text-purple-300 border border-purple-500/30">
                    {hub.deal_win_model.version}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400">{hub.deal_win_model.algorithm}</p>
                <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-800 text-[10px] font-mono">
                  <div>
                    <span className="text-slate-500 block">AUC-ROC</span>
                    <span className="text-emerald-400 font-bold">{(hub.deal_win_model.accuracy_auc_roc * 100).toFixed(1)}%</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Precision</span>
                    <span className="text-slate-200 font-bold">{(hub.deal_win_model.precision * 100).toFixed(1)}%</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Brier Loss</span>
                    <span className="text-cyan-400 font-bold">{hub.deal_win_model.brier_score}</span>
                  </div>
                </div>
              </div>

              {/* Feature Importance Weights */}
              <div className="space-y-2 pt-2">
                <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                  <BarChart3 className="w-3.5 h-3.5 text-brand-400" />
                  Lead Feature Importances
                </span>
                <div className="space-y-2">
                  {Object.entries(hub.lead_scoring_model.feature_importances).map(([feature, weight]) => (
                    <div key={feature} className="space-y-1">
                      <div className="flex justify-between text-[11px]">
                        <span className="text-slate-400">{feature}</span>
                        <span className="text-slate-200 font-mono">{(weight * 100).toFixed(0)}%</span>
                      </div>
                      <div className="w-full bg-slate-950 rounded-full h-1.5 overflow-hidden">
                        <div
                          className="bg-brand-500 h-1.5 rounded-full"
                          style={{ width: `${weight * 100}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Predictive Lead Quality Leaderboard (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          <Card className="glass-card">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Award className="w-4 h-4 text-brand-400" />
                Predictive Lead Quality Scores
              </CardTitle>
              <CardDescription>
                Real-time scoring (0–100) with explainable positive/negative factors and recommended action
              </CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              {hub.recent_lead_predictions.length === 0 ? (
                <div className="text-center py-12 text-xs text-slate-500">
                  No active leads available for scoring.
                </div>
              ) : (
                <div className="divide-y divide-slate-800/60 max-h-[460px] overflow-y-auto">
                  {hub.recent_lead_predictions.map((p) => (
                    <div key={p.lead_id} className="p-4 space-y-2 hover:bg-slate-850/40 transition">
                      <div className="flex items-center justify-between">
                        <div>
                          <span className="font-bold text-xs text-slate-100">{p.lead_name}</span>
                          <span className="text-slate-400 text-xs ml-2">({p.company_name})</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className={`px-2 py-0.5 rounded text-xs font-bold border ${getGradeBadge(p.grade)}`}>
                            Grade {p.grade}
                          </span>
                          <span className="font-mono text-sm font-bold text-white">{p.score}/100</span>
                        </div>
                      </div>

                      {/* Factors */}
                      <div className="flex flex-wrap gap-1.5">
                        {p.positive_factors.map((f, i) => (
                          <span
                            key={i}
                            className="px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20 text-[10px] text-emerald-300"
                          >
                            {f}
                          </span>
                        ))}
                        {p.negative_factors.map((f, i) => (
                          <span
                            key={i}
                            className="px-2 py-0.5 rounded bg-rose-500/10 border border-rose-500/20 text-[10px] text-rose-300"
                          >
                            {f}
                          </span>
                        ))}
                      </div>

                      {/* Action */}
                      <div className="text-[11px] text-brand-300 flex items-center gap-1.5 pt-1">
                        <Sparkles className="w-3 h-3 text-brand-400 shrink-0" />
                        <span>Recommended: {p.recommended_action}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Full-width Section: Deal Win Probability & At-Risk Radar */}
      <Card className="glass-card">
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-purple-400" />
            Deal Win Probability & Risk Early Warning
          </CardTitle>
          <CardDescription>
            Continuous probability estimation across active pipeline stages
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          {hub.recent_deal_predictions.length === 0 ? (
            <div className="text-center py-12 text-xs text-slate-500">
              No active pipeline deals found.
            </div>
          ) : (
            <div className="divide-y divide-slate-800/60">
              {hub.recent_deal_predictions.map((deal) => (
                <div key={deal.deal_id} className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-slate-850/40 transition">
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-xs text-slate-100 truncate">{deal.deal_title}</span>
                      <span className="text-xs text-slate-400">• {deal.customer_name}</span>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${getRiskBadge(deal.risk_level)}`}>
                        {deal.risk_level} RISK
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-2 text-[11px] text-slate-400">
                      <span>Value: <strong className="text-slate-200">${deal.amount.toLocaleString()}</strong></span>
                      <span>Est. Close: <strong className="text-slate-200">{deal.predicted_close_days} Days</strong></span>
                    </div>
                    {deal.churn_risk_warning && (
                      <p className="text-[11px] text-rose-400 flex items-center gap-1">
                        <AlertCircle className="w-3 h-3 text-rose-400 shrink-0" />
                        {deal.churn_risk_warning}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-4 shrink-0">
                    <div className="w-36 space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="text-slate-400">Win Chance</span>
                        <span className="font-mono font-bold text-white">{deal.win_probability}%</span>
                      </div>
                      <div className="w-full bg-slate-950 rounded-full h-2 overflow-hidden">
                        <div
                          className={`h-2 rounded-full ${
                            deal.win_probability >= 70
                              ? 'bg-emerald-500'
                              : deal.win_probability >= 50
                              ? 'bg-brand-500'
                              : deal.win_probability >= 30
                              ? 'bg-amber-500'
                              : 'bg-rose-500'
                          }`}
                          style={{ width: `${deal.win_probability}%` }}
                        />
                      </div>
                    </div>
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
