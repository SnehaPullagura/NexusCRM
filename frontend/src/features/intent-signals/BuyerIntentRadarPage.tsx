import React, { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import {
  intentSignalService,
  DomainEnrichmentResult,
} from '../../services/intentSignalService';
import {
  Radar,
  Sparkles,
  Globe,
  Flame,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Spinner } from '../../components/ui/Spinner';

export const BuyerIntentRadarPage: React.FC = () => {
  const [lookupDomain, setLookupDomain] = useState('databricks.com');
  const [enrichResult, setEnrichResult] = useState<DomainEnrichmentResult | null>(null);

  const { data: signals, isLoading } = useQuery({
    queryKey: ['buyer-intent-signals'],
    queryFn: () => intentSignalService.listSignals(),
  });

  const enrichMutation = useMutation({
    mutationFn: () => intentSignalService.enrichDomain(lookupDomain),
    onSuccess: (res) => {
      setEnrichResult(res);
    },
  });

  const signalList = signals || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
            <Radar className="w-7 h-7 text-brand-400" />
            B2B Buyer Intent Radar & Firmographic Oracle
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Real-time IP deanonymization, 3rd-party surge intent detection, technographic stack discovery, and firmographic scoring
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[11px] font-mono text-amber-400 bg-amber-500/10 px-3 py-1 rounded-full border border-amber-500/20 flex items-center gap-1 font-bold">
            <Flame className="w-3.5 h-3.5 text-amber-400" /> Active Surge Tracking: 24 Accounts
          </span>
        </div>
      </div>

      {/* Domain Lookup & Enrichment Box */}
      <Card className="glass-card">
        <CardHeader className="pb-3 border-b border-slate-800 bg-slate-950/40">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Globe className="w-4 h-4 text-brand-400" />
              <CardTitle className="text-sm">Instant Domain Firmographic & Technographic Enrichment</CardTitle>
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-5 space-y-4 text-xs">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (lookupDomain.trim()) enrichMutation.mutate();
            }}
            className="flex gap-2"
          >
            <input
              type="text"
              placeholder="e.g. hashicorp.com"
              value={lookupDomain}
              onChange={(e) => setLookupDomain(e.target.value)}
              className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-brand-500"
            />
            <Button
              variant="primary"
              size="sm"
              type="submit"
              disabled={enrichMutation.isPending || !lookupDomain.trim()}
              className="flex items-center gap-1.5"
            >
              {enrichMutation.isPending ? <Spinner size="sm" /> : <Sparkles className="w-3.5 h-3.5" />}
              <span>Inspect Intent & Tech Stack</span>
            </Button>
          </form>

          {enrichResult && (
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-1">
                <span className="text-[10px] text-slate-500 font-mono">Organization Profile</span>
                <p className="text-sm font-bold text-white">{enrichResult.company_name}</p>
                <p className="text-[11px] text-slate-400">{enrichResult.industry}</p>
                <p className="text-[10px] text-slate-500 font-mono">~{enrichResult.employee_count} Employees</p>
              </div>

              <div className="space-y-1">
                <span className="text-[10px] text-slate-500 font-mono">Surge Topics Researched</span>
                <div className="flex flex-wrap gap-1 mt-1">
                  {enrichResult.research_topics.map((t, i) => (
                    <span key={i} className="px-1.5 py-0.5 rounded bg-brand-500/10 text-brand-300 text-[10px] font-mono border border-brand-500/20">
                      {t}
                    </span>
                  ))}
                </div>
              </div>

              <div className="space-y-1">
                <span className="text-[10px] text-slate-500 font-mono">Detected Technographic Stack</span>
                <div className="flex flex-wrap gap-1 mt-1">
                  {enrichResult.technologies_detected.map((t, i) => (
                    <span key={i} className="px-1.5 py-0.5 rounded bg-cyan-500/10 text-cyan-300 text-[10px] font-mono border border-cyan-500/20">
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Surging Accounts Table */}
      <Card className="glass-card">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Surging Buyer Intent Accounts</CardTitle>
          <CardDescription>Accounts exhibiting high content consumption velocity on CRM, CPQ, and Sales automation topics</CardDescription>
        </CardHeader>

        <CardContent className="p-0">
          {isLoading ? (
            <div className="py-20 flex justify-center">
              <Spinner size="lg" className="text-brand-400" />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-950/60 text-slate-400 font-mono border-b border-slate-800">
                  <tr>
                    <th className="py-2.5 px-4">Account Domain</th>
                    <th className="py-2.5 px-4">Surge Intent Score</th>
                    <th className="py-2.5 px-4">Research Topics</th>
                    <th className="py-2.5 px-4">Tech Stack</th>
                    <th className="py-2.5 px-4">Industry</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-mono">
                  {signalList.map((sig) => (
                    <tr key={sig.id} className="hover:bg-slate-850/40 transition">
                      <td className="py-3 px-4">
                        <span className="font-bold text-white font-sans text-xs">{sig.company_name}</span>
                        <span className="block text-[10px] text-slate-500 font-mono">{sig.company_domain}</span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-1.5">
                          <span className="text-amber-400 font-bold text-sm">{sig.intent_score}</span>
                          <span className="text-[10px] px-1.5 py-0.2 rounded bg-amber-500/10 text-amber-400 font-bold border border-amber-500/20">
                            {sig.surge_level}
                          </span>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex flex-wrap gap-1 max-w-[240px]">
                          {sig.researched_topics.map((t, idx) => (
                            <span key={idx} className="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800 text-[10px] text-brand-300">
                              {t}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex flex-wrap gap-1 max-w-[200px]">
                          {sig.technographic_stack.map((t, idx) => (
                            <span key={idx} className="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800 text-[10px] text-cyan-300">
                              {t}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-slate-400 font-sans text-xs">{sig.industry}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
