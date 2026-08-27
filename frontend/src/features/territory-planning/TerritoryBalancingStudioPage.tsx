import React, { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import {
  territoryPlanningService,
  OptimizeBalancingResult,
} from '../../services/territoryPlanningService';
import {
  Compass,
  Sliders,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Spinner } from '../../components/ui/Spinner';

export const TerritoryBalancingStudioPage: React.FC = () => {
  const [repCount, setRepCount] = useState(5);
  const [optResult, setOptResult] = useState<OptimizeBalancingResult | null>(null);

  const { data: plans, isLoading } = useQuery({
    queryKey: ['territory-plans'],
    queryFn: () => territoryPlanningService.listPlans(),
  });

  const optimizeMutation = useMutation({
    mutationFn: () =>
      territoryPlanningService.optimizeBalancing({
        territory_accounts: [],
        target_rep_count: repCount,
      }),
    onSuccess: (res) => {
      setOptResult(res);
    },
  });

  const planList = plans || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
            <Compass className="w-7 h-7 text-brand-400" />
            Territory Balancing Studio & Gini Quota Optimizer
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Calculate Gini index fairness, optimize enterprise account redistributions, and eliminate sales territory disparities
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[11px] font-mono text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20 flex items-center gap-1 font-bold">
            <CheckCircle2 className="w-3 h-3" /> Target Gini Index: &lt; 0.20 (Optimal)
          </span>
        </div>
      </div>

      {/* Optimizer Sandbox Card */}
      <Card className="glass-card">
        <CardHeader className="pb-3 border-b border-slate-800 bg-slate-950/40">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sliders className="w-4 h-4 text-brand-400" />
              <CardTitle className="text-sm">Gini Territory Optimization Algorithm</CardTitle>
            </div>

            <Button
              variant="primary"
              size="sm"
              onClick={() => optimizeMutation.mutate()}
              disabled={optimizeMutation.isPending}
              className="flex items-center gap-1.5 text-xs"
            >
              {optimizeMutation.isPending ? <Spinner size="sm" /> : <Sparkles className="w-3.5 h-3.5" />}
              <span>Run Balancing Algorithm</span>
            </Button>
          </div>
        </CardHeader>

        <CardContent className="p-5 space-y-4 text-xs">
          <div className="flex items-center gap-4">
            <div className="flex-1">
              <label className="block text-slate-400 mb-1">Target Account Executive Team Size: {repCount} Reps</label>
              <input
                type="range"
                min="3"
                max="12"
                value={repCount}
                onChange={(e) => setRepCount(parseInt(e.target.value))}
                className="w-full accent-brand-500"
              />
            </div>
          </div>

          {optResult && (
            <div className="space-y-4 pt-2">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                  <span className="text-[10px] text-slate-400">Baseline Gini Index</span>
                  <p className="text-lg font-bold text-rose-400 font-mono mt-0.5">{optResult.original_gini_index}</p>
                </div>

                <div className="p-3 rounded-xl bg-emerald-950/20 border border-emerald-500/30">
                  <span className="text-[10px] text-emerald-300 font-bold">Optimized Gini Index</span>
                  <p className="text-lg font-bold text-emerald-400 font-mono mt-0.5">{optResult.optimized_gini_index}</p>
                </div>

                <div className="p-3 rounded-xl bg-cyan-950/20 border border-cyan-500/30">
                  <span className="text-[10px] text-cyan-300 font-bold">Fairness Improvement</span>
                  <p className="text-lg font-bold text-cyan-400 font-mono mt-0.5">+{optResult.improvement_percentage}%</p>
                </div>
              </div>

              {/* Recommended Allocations */}
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-950/60 text-slate-400 font-mono border-b border-slate-800">
                    <tr>
                      <th className="py-2.5 px-3">Sales Rep</th>
                      <th className="py-2.5 px-3">Assigned Accounts</th>
                      <th className="py-2.5 px-3">Pipeline Value</th>
                      <th className="py-2.5 px-3">Target Quota</th>
                      <th className="py-2.5 px-3">Projected Attainment</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 font-mono">
                    {optResult.recommended_allocations.map((alloc, idx) => (
                      <tr key={idx} className="hover:bg-slate-850/40">
                        <td className="py-3 px-3 font-bold text-white font-sans">{alloc.rep_name}</td>
                        <td className="py-3 px-3 text-cyan-300">{alloc.assigned_accounts_count} Accounts</td>
                        <td className="py-3 px-3 font-bold text-slate-200">
                          ${alloc.total_pipeline_value.toLocaleString()}
                        </td>
                        <td className="py-3 px-3 text-slate-400">
                          ${alloc.annual_quota_target.toLocaleString()}
                        </td>
                        <td className="py-3 px-3 font-bold text-emerald-400">{alloc.projected_attainment}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Active Fiscal Plans */}
      <Card className="glass-card">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Fiscal Year Quota Allocation Plans</CardTitle>
          <CardDescription>Published enterprise quota assignments and territory coverage scopes</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="py-16 flex justify-center">
              <Spinner size="lg" className="text-brand-400" />
            </div>
          ) : (
            <div className="divide-y divide-slate-800/60">
              {planList.map((plan) => (
                <div key={plan.id} className="p-4 hover:bg-slate-850/40 transition space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded bg-brand-500/10 text-brand-400 font-mono text-[10px] font-bold">
                        FY{plan.fiscal_year}
                      </span>
                      <h3 className="font-bold text-white text-sm">{plan.name}</h3>
                    </div>
                    <span className="font-mono text-emerald-400 font-bold text-xs">
                      Gini Index: {plan.gini_fairness_index}
                    </span>
                  </div>
                  {plan.description && <p className="text-slate-400 text-xs">{plan.description}</p>}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
