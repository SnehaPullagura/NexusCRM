import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { segmentationService } from '../../services/segmentationService';
import { NLPSentimentAnalysis } from '../../types/segmentation';
import {
  Users,
  Sparkles,
  Award,
  TrendingUp,
  AlertTriangle,
  Moon,
  Zap,
  CheckCircle2,
  Brain,
  Building2,
  MessageSquare,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Spinner } from '../../components/ui/Spinner';

export const CustomerSegmentationPage: React.FC = () => {
  const queryClient = useQueryClient();
  const [nlpText, setNlpText] = useState(
    'The CTO mentioned an urgent renewal deadline and confirmed a $120,000 budget, but requested a competitive comparison against Salesforce before signing.'
  );
  const [nlpResult, setNlpResult] = useState<NLPSentimentAnalysis | null>(null);

  // 1. Fetch Segmentation Overview
  const { data: hub, isLoading } = useQuery({
    queryKey: ['segmentation-overview'],
    queryFn: () => segmentationService.getOverview(),
  });

  // 2. Complete NBA Mutation
  const completeMutation = useMutation({
    mutationFn: (actionId: string) => segmentationService.completeAction(actionId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['segmentation-overview'] });
    },
  });

  // 3. NLP Analysis Mutation
  const nlpMutation = useMutation({
    mutationFn: (text: string) => segmentationService.analyzeNLP(text),
    onSuccess: (data) => {
      setNlpResult(data);
    },
  });

  if (isLoading || !hub) {
    return (
      <div className="py-24 flex flex-col items-center justify-center space-y-3">
        <Spinner size="lg" className="text-brand-400" />
        <p className="text-xs text-slate-400 font-mono">Clustering RFM Behavioral Customer Segments...</p>
      </div>
    );
  }

  const getSegmentColor = (segment: string) => {
    switch (segment) {
      case 'CHAMPIONS':
        return { border: 'border-emerald-500/30', bg: 'bg-emerald-500/10', text: 'text-emerald-300', icon: <Award className="w-5 h-5 text-emerald-400" /> };
      case 'LOYAL_GROWTH':
        return { border: 'border-brand-500/30', bg: 'bg-brand-500/10', text: 'text-brand-300', icon: <TrendingUp className="w-5 h-5 text-brand-400" /> };
      case 'POTENTIAL_HIGH_VALUE':
        return { border: 'border-cyan-500/30', bg: 'bg-cyan-500/10', text: 'text-cyan-300', icon: <Zap className="w-5 h-5 text-cyan-400" /> };
      case 'AT_RISK_CHURN':
        return { border: 'border-rose-500/30', bg: 'bg-rose-500/10', text: 'text-rose-300', icon: <AlertTriangle className="w-5 h-5 text-rose-400" /> };
      default:
        return { border: 'border-slate-700', bg: 'bg-slate-800/40', text: 'text-slate-400', icon: <Moon className="w-5 h-5 text-slate-400" /> };
    }
  };

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case 'URGENT':
        return 'bg-rose-500/20 text-rose-300 border-rose-500/30';
      case 'HIGH':
        return 'bg-amber-500/20 text-amber-300 border-amber-500/30';
      default:
        return 'bg-brand-500/20 text-brand-300 border-brand-500/30';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="pb-4 border-b border-slate-800">
        <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
          <Users className="w-7 h-7 text-brand-400" />
          AI Customer Segmentation & Next-Best-Action Engine
        </h1>
        <p className="text-xs text-slate-400 mt-0.5">
          RFM behavioral account clustering, context-aware Next-Best-Action recommendations, and NLP text sentiment extraction
        </p>
      </div>

      {/* 5 Segment Cluster Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3.5">
        {hub.segments.map((seg) => {
          const style = getSegmentColor(seg.segment);
          return (
            <Card key={seg.segment} className={`glass-card border ${style.border}`}>
              <CardContent className="p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="p-2 rounded-lg bg-slate-950/80 border border-slate-800">
                    {style.icon}
                  </div>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${style.bg} ${style.text}`}>
                    {seg.customer_count} Accounts
                  </span>
                </div>
                <div>
                  <h3 className="font-bold text-xs text-white">{seg.label}</h3>
                  <p className="text-[10px] text-slate-400 line-clamp-2 mt-0.5">{seg.description}</p>
                </div>
                <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-[11px]">
                  <span className="text-slate-500">ARR Value:</span>
                  <span className="font-mono font-bold text-slate-200">${seg.total_revenue.toLocaleString()}</span>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Two Column Section: Next-Best-Actions Feed vs NLP Sentiment Analyzer */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Next-Best-Action (NBA) Priorities Feed (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          <Card className="glass-card">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-base flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-brand-400" />
                    Prioritized Next-Best-Actions (NBA)
                  </CardTitle>
                  <CardDescription>
                    Context-aware recommendations computed by AI decision trees
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              {hub.top_next_best_actions.length === 0 ? (
                <div className="text-center py-16 text-xs text-slate-500">
                  No active recommendations pending.
                </div>
              ) : (
                <div className="divide-y divide-slate-800/60 max-h-[460px] overflow-y-auto">
                  {hub.top_next_best_actions.map((act) => (
                    <div key={act.id} className="p-4 space-y-2.5 hover:bg-slate-850/40 transition">
                      <div className="flex items-start justify-between gap-3">
                        <div className="space-y-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${getPriorityBadge(act.priority)}`}>
                              {act.priority}
                            </span>
                            <span className="font-bold text-xs text-slate-100 truncate">{act.title}</span>
                          </div>
                          <p className="text-[11px] text-slate-400">{act.reasoning}</p>
                        </div>

                        <Button
                          variant={act.is_completed ? 'secondary' : 'primary'}
                          size="sm"
                          disabled={act.is_completed || completeMutation.isPending}
                          onClick={() => completeMutation.mutate(act.id)}
                          className="shrink-0 text-xs"
                        >
                          {act.is_completed ? (
                            <span className="flex items-center gap-1 text-emerald-400">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              Completed
                            </span>
                          ) : (
                            'Accept & Execute'
                          )}
                        </Button>
                      </div>

                      <div className="flex items-center justify-between text-[11px] pt-1 text-slate-500 font-mono">
                        <span>Revenue Impact: <strong className="text-emerald-400">${act.impact_revenue.toLocaleString()}</strong></span>
                        <div className="flex items-center gap-2">
                          <span>Confidence:</span>
                          <span className="text-brand-300 font-bold">{act.confidence_score}%</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right Column: NLP Text & Email Sentiment Tool (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          <Card className="glass-card">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Brain className="w-4 h-4 text-purple-400" />
                NLP Sentiment & Entity Extractor
              </CardTitle>
              <CardDescription>
                Extract budget signals, competitor mentions, and sentiment from notes/emails
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1.5">
                  Input Customer Communication Text / Meeting Note
                </label>
                <textarea
                  rows={4}
                  value={nlpText}
                  onChange={(e) => setNlpText(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-brand-500 font-mono resize-none"
                  placeholder="Paste email or meeting transcript note..."
                />
              </div>

              <Button
                variant="primary"
                size="sm"
                onClick={() => nlpMutation.mutate(nlpText)}
                disabled={nlpMutation.isPending || !nlpText.trim()}
                className="w-full flex items-center justify-center gap-2"
              >
                {nlpMutation.isPending ? <Spinner size="sm" /> : <MessageSquare className="w-3.5 h-3.5" />}
                <span>Analyze Text with NLP Engine</span>
              </Button>

              {nlpResult && (
                <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 space-y-2.5 text-xs animate-in fade-in duration-150">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400 font-medium">Sentiment Classification</span>
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                        nlpResult.sentiment === 'URGENT'
                          ? 'bg-rose-500/20 text-rose-300 border-rose-500/30'
                          : nlpResult.sentiment === 'POSITIVE'
                          ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                          : nlpResult.sentiment === 'NEGATIVE'
                          ? 'bg-orange-500/20 text-orange-300 border-orange-500/30'
                          : 'bg-slate-800 text-slate-300 border-slate-700'
                      }`}
                    >
                      {nlpResult.sentiment} ({(nlpResult.confidence * 100).toFixed(0)}%)
                    </span>
                  </div>

                  {/* Extracted Entities */}
                  {nlpResult.extracted_entities.length > 0 && (
                    <div className="space-y-1">
                      <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                        Extracted Entities
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {nlpResult.extracted_entities.map((e, idx) => (
                          <span
                            key={idx}
                            className="px-2 py-0.5 rounded bg-brand-500/10 border border-brand-500/30 text-[10px] text-brand-300 font-mono"
                          >
                            {e.type}: <strong>{e.text}</strong>
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Strategic Insights */}
                  <div className="space-y-1 pt-1 border-t border-slate-800">
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                      Strategic AI Takeaways
                    </span>
                    <ul className="space-y-1 text-[11px] text-slate-300">
                      {nlpResult.key_insights.map((ins, idx) => (
                        <li key={idx} className="flex items-start gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                          <span>{ins}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Customer RFM Behavioral Accounts Directory Table */}
      <Card className="glass-card">
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Building2 className="w-4 h-4 text-brand-400" />
            Customer RFM Behavioral Account Matrix
          </CardTitle>
          <CardDescription>
            Account segmentation based on Recency (days), Engagement Frequency, and Monetary ARR
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-950/60 text-slate-400 uppercase font-mono text-[10px] border-b border-slate-800">
                <tr>
                  <th className="px-4 py-3">Account Name</th>
                  <th className="px-4 py-3">Industry</th>
                  <th className="px-4 py-3">Recency</th>
                  <th className="px-4 py-3">Frequency</th>
                  <th className="px-4 py-3">Monetary ARR</th>
                  <th className="px-4 py-3">Segment Cluster</th>
                  <th className="px-4 py-3">Health Score</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {hub.customers.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-8 text-center text-slate-500">
                      No customer accounts found for segmentation.
                    </td>
                  </tr>
                ) : (
                  hub.customers.map((c) => {
                    const style = getSegmentColor(c.segment);
                    return (
                      <tr key={c.customer_id} className="hover:bg-slate-850/40 transition">
                        <td className="px-4 py-3 font-bold text-white">{c.customer_name}</td>
                        <td className="px-4 py-3 text-slate-400">{c.industry || 'Enterprise'}</td>
                        <td className="px-4 py-3 font-mono text-slate-300">{c.recency_days} Days ago</td>
                        <td className="px-4 py-3 font-mono text-slate-300">{c.frequency_score} Touchpoints</td>
                        <td className="px-4 py-3 font-mono font-bold text-emerald-400">${c.monetary_score.toLocaleString()}</td>
                        <td className="px-4 py-3">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${style.bg} ${style.text} ${style.border}`}>
                            {c.segment.replace('_', ' ')}
                          </span>
                        </td>
                        <td className="px-4 py-3 font-mono font-bold text-slate-200">
                          {c.health_score}/100
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
