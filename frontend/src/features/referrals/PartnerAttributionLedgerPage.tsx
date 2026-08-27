import React, { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import {
  referralService,
  AttributionSimulationResult,
} from '../../services/referralService';
import {
  GitFork,
  CheckCircle2,
  PieChart,
  Sparkles,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Spinner } from '../../components/ui/Spinner';

export const PartnerAttributionLedgerPage: React.FC = () => {
  const [dealVal, setDealVal] = useState('500000');
  const [simResult, setSimResult] = useState<AttributionSimulationResult | null>(null);

  const { data: entries, isLoading } = useQuery({
    queryKey: ['referral-ledger'],
    queryFn: () => referralService.listLedger(),
  });

  const simMutation = useMutation({
    mutationFn: () => referralService.simulateAttribution(parseFloat(dealVal) || 500000),
    onSuccess: (res) => {
      setSimResult(res);
    },
  });

  const entryList = entries || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
            <GitFork className="w-7 h-7 text-brand-400" />
            Channel Partner Multi-Touch Attribution & Split Ledger
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Multi-touch revenue attribution modeling (First-Touch, Last-Touch, W-Shaped) and partner referral commission settlement
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[11px] font-mono text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20 flex items-center gap-1 font-bold">
            <CheckCircle2 className="w-3.5 h-3.5" /> W-Shaped Attribution Active
          </span>
        </div>
      </div>

      {/* Attribution Model Simulator */}
      <Card className="glass-card">
        <CardHeader className="pb-3 border-b border-slate-800 bg-slate-950/40">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <PieChart className="w-4 h-4 text-brand-400" />
              <CardTitle className="text-sm">Multi-Touch Revenue Attribution Modeler</CardTitle>
            </div>

            <Button
              variant="primary"
              size="sm"
              onClick={() => simMutation.mutate()}
              disabled={simMutation.isPending}
              className="flex items-center gap-1.5 text-xs"
            >
              {simMutation.isPending ? <Spinner size="sm" /> : <Sparkles className="w-3.5 h-3.5" />}
              <span>Simulate Attribution Splits</span>
            </Button>
          </div>
        </CardHeader>

        <CardContent className="p-5 space-y-4 text-xs">
          <div className="flex items-center gap-4">
            <div className="flex-1">
              <label className="block text-slate-400 mb-1 font-medium">Simulated Closed-Won Deal ARR ($)</label>
              <input
                type="number"
                value={dealVal}
                onChange={(e) => setDealVal(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-brand-500"
              />
            </div>
          </div>

          {simResult && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              {/* W-Shaped Split */}
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                <span className="text-[10px] font-bold text-cyan-400 uppercase font-mono">
                  W-Shaped Model Allocation (30% / 30% / 30% / 10%)
                </span>
                <div className="space-y-1.5 font-mono text-[11px]">
                  {Object.entries(simResult.w_shaped_allocation).map(([k, v]) => (
                    <div key={k} className="flex justify-between text-slate-300">
                      <span>{k}:</span>
                      <span className="font-bold text-white">${v.toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Linear Split */}
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                <span className="text-[10px] font-bold text-brand-400 uppercase font-mono">
                  Linear Uniform Split (25% Equal)
                </span>
                <div className="space-y-1.5 font-mono text-[11px]">
                  {Object.entries(simResult.linear_allocation).map(([k, v]) => (
                    <div key={k} className="flex justify-between text-slate-300">
                      <span>{k}:</span>
                      <span className="font-bold text-white">${v.toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Ledger Table */}
      <Card className="glass-card">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Partner Referral Commission Ledger</CardTitle>
          <CardDescription>Audited rev share payouts credited to co-sell partners and GSI alliances</CardDescription>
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
                    <th className="py-2.5 px-4">Partner Organization</th>
                    <th className="py-2.5 px-4">Closed Deal</th>
                    <th className="py-2.5 px-4">Deal ARR</th>
                    <th className="py-2.5 px-4">Commission %</th>
                    <th className="py-2.5 px-4">Payout Amount</th>
                    <th className="py-2.5 px-4">Settlement Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-mono">
                  {entryList.map((e) => (
                    <tr key={e.id} className="hover:bg-slate-850/40 transition">
                      <td className="py-3 px-4 font-bold text-white font-sans">{e.partner_name}</td>
                      <td className="py-3 px-4 text-slate-300 font-sans text-xs">{e.opportunity_name}</td>
                      <td className="py-3 px-4 font-bold text-slate-200">${e.deal_amount.toLocaleString()}</td>
                      <td className="py-3 px-4 text-amber-400">{e.commission_rate_percentage}%</td>
                      <td className="py-3 px-4 font-bold text-emerald-400">${e.payout_amount.toLocaleString()}</td>
                      <td className="py-3 px-4">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            e.is_settled
                              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                              : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                          }`}
                        >
                          {e.is_settled ? 'SETTLED' : 'PENDING'}
                        </span>
                      </td>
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
