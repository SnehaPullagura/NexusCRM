import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { voiceAgentService } from '../../services/voiceAgentService';
import {
  Mic,
  Radio,
  Sparkles,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/Card';
import { Spinner } from '../../components/ui/Spinner';

export const LiveCallCoachingPage: React.FC = () => {
  const { data: cues, isLoading } = useQuery({
    queryKey: ['voice-cues'],
    queryFn: () => voiceAgentService.listCues(),
  });

  const { data: metrics } = useQuery({
    queryKey: ['speech-metrics'],
    queryFn: () => voiceAgentService.getSpeechMetrics(),
  });

  const cueList = cues || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
            <Mic className="w-7 h-7 text-brand-400" />
            Real-Time AI Voice Agent & Objection Handling Copilot
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Sub-second real-time speech diarization, live objection rebuttal cards, and talk/listen velocity coaching
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[11px] font-mono text-rose-400 bg-rose-500/10 px-3 py-1 rounded-full border border-rose-500/20 flex items-center gap-1.5 font-bold">
            <Radio className="w-2.5 h-2.5 animate-pulse text-rose-500" /> LIVE CALL IN PROGRESS (04:18)
          </span>
        </div>
      </div>

      {/* Rep Speech Radar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card className="glass-card">
          <CardContent className="p-4">
            <span className="text-[10px] text-slate-400 font-medium">Speech Velocity</span>
            <p className="text-2xl font-bold text-white font-mono mt-1">{metrics?.wpm_speed ?? 142} WPM</p>
            <span className="text-[10px] text-emerald-400 font-bold mt-0.5">Optimal Pacing (130-150)</span>
          </CardContent>
        </Card>

        <Card className="glass-card">
          <CardContent className="p-4">
            <span className="text-[10px] text-slate-400 font-medium">Talk / Listen Ratio</span>
            <p className="text-2xl font-bold text-cyan-400 font-mono mt-1">
              {metrics?.talk_listen_ratio_rep ?? 46}% / {metrics?.talk_listen_ratio_prospect ?? 54}%
            </p>
            <span className="text-[10px] text-emerald-400 font-bold mt-0.5">Healthy Discovery Mix</span>
          </CardContent>
        </Card>

        <Card className="glass-card">
          <CardContent className="p-4">
            <span className="text-[10px] text-slate-400 font-medium">Filler Word Count</span>
            <p className="text-2xl font-bold text-brand-400 font-mono mt-1">{metrics?.filler_words_count ?? 2}</p>
            <span className="text-[10px] text-slate-400 mt-0.5">"like", "um", "you know"</span>
          </CardContent>
        </Card>

        <Card className="glass-card">
          <CardContent className="p-4">
            <span className="text-[10px] text-slate-400 font-medium">Prospect Sentiment</span>
            <p className="text-2xl font-bold text-emerald-400 font-mono mt-1">
              {((metrics?.sentiment_index ?? 0.88) * 100).toFixed(0)}%
            </p>
            <span className="text-[10px] text-emerald-400 font-bold mt-0.5">Highly Receptive</span>
          </CardContent>
        </Card>
      </div>

      {/* Objection Rebuttal Stream */}
      <Card className="glass-card">
        <CardHeader className="pb-3 border-b border-slate-800 bg-slate-950/40">
          <CardTitle className="text-base flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-brand-400" />
            Live AI Battlecard & Objection Rebuttal Feed
          </CardTitle>
          <CardDescription>Instant recommendations triggered by live speech diarization</CardDescription>
        </CardHeader>

        <CardContent className="p-0">
          {isLoading ? (
            <div className="py-20 flex justify-center">
              <Spinner size="lg" className="text-brand-400" />
            </div>
          ) : (
            <div className="divide-y divide-slate-800/60 font-mono text-xs">
              {cueList.map((cue) => (
                <div key={cue.id} className="p-4 hover:bg-slate-850/40 transition space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/10 text-amber-300 border border-amber-500/20">
                      {cue.objection_type.replace('_', ' ')}
                    </span>
                    <span className="text-[10px] text-emerald-400 font-bold">
                      Confidence: {(cue.confidence_score * 100).toFixed(0)}%
                    </span>
                  </div>

                  <div className="p-2.5 rounded-lg bg-slate-950/70 border border-slate-800 text-xs font-sans text-slate-300 italic">
                    "{cue.transcript_snippet}"
                  </div>

                  <div className="p-3 rounded-xl bg-brand-950/30 border border-brand-500/30 space-y-1 font-sans">
                    <span className="text-[10px] font-bold font-mono text-brand-400 uppercase">Suggested Pivot / Rebuttal:</span>
                    <p className="text-xs text-white leading-relaxed font-medium">{cue.suggested_rebuttal}</p>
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
