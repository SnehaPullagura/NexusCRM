import React, { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { cpqPricingService, PricingRule } from '../../services/cpqPricingService';
import {
  Tag,
  Plus,
  Trash2,
  Layers,
  Calculator,
  Award,
  X,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Spinner } from '../../components/ui/Spinner';

export const CPQPricingRulesPage: React.FC = () => {
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  // Quote Simulator States
  const [simQty, setSimQty] = useState(60);
  const [simUnitPrice, setSimUnitPrice] = useState(2400);
  const [simTier, setSimTier] = useState('ENTERPRISE');
  const [simYears, setSimYears] = useState(3);
  const [simPrepay] = useState(true);

  // Commission Calculator States
  const [closedDealAmount, setClosedDealAmount] = useState(150000);
  const [currentAttainment, setCurrentAttainment] = useState(850000);

  // New Rule Form
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [ruleType, setRuleType] = useState<'VOLUME_TIERED' | 'BUNDLE_DISCOUNT' | 'MULTI_YEAR_PREPAY'>('VOLUME_TIERED');
  const [minQty, setMinQty] = useState('20');
  const [discountPct, setDiscountPct] = useState('12');

  const { data: rules, isLoading, refetch } = useQuery({
    queryKey: ['cpq-pricing-rules'],
    queryFn: () => cpqPricingService.listRules(),
  });

  const { data: simResult } = useQuery({
    queryKey: ['quote-pricing-sim', simQty, simUnitPrice, simTier, simYears, simPrepay],
    queryFn: () =>
      cpqPricingService.calculateQuotePricing({
        items: [{ product_id: 'prod_cloud_suite', quantity: Number(simQty), unit_price: Number(simUnitPrice) }],
        customer_tier: simTier,
        contract_years: Number(simYears),
        is_prepaid: simPrepay,
      }),
  });

  const { data: commResult } = useQuery({
    queryKey: ['commission-calc', closedDealAmount, currentAttainment],
    queryFn: () =>
      cpqPricingService.calculateCommission({
        rep_user_id: 'rep_enterprise_01',
        closed_deal_amount: Number(closedDealAmount),
        current_attainment_arr: Number(currentAttainment),
      }),
  });

  const createMutation = useMutation({
    mutationFn: (payload: Partial<PricingRule>) => cpqPricingService.createRule(payload),
    onSuccess: () => {
      setIsCreateModalOpen(false);
      resetForm();
      refetch();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => cpqPricingService.deleteRule(id),
    onSuccess: () => {
      refetch();
    },
  });

  const resetForm = () => {
    setName('');
    setDescription('');
    setRuleType('VOLUME_TIERED');
    setMinQty('20');
    setDiscountPct('12');
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    createMutation.mutate({
      name,
      description,
      rule_type: ruleType,
      min_quantity: parseInt(minQty) || 1,
      discount_percentage: parseFloat(discountPct) || 0,
      is_active: true,
      priority: 10,
    });
  };

  const ruleList = rules || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
            <Tag className="w-7 h-7 text-brand-400" />
            CPQ Pricing Rules, Discount Matrices & Commissions
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Configure volume tiers, automated bundle discounts, multi-year prepay incentives, and rep quota accelerators
          </p>
        </div>

        <Button variant="primary" size="sm" onClick={() => setIsCreateModalOpen(true)} className="flex items-center gap-2">
          <Plus className="w-3.5 h-3.5" />
          <span>New Pricing Rule</span>
        </Button>
      </div>

      {/* Top Section: Active Rules Table & Pricing Simulator */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left 7 Cols: Active Rules */}
        <div className="lg:col-span-7 space-y-4">
          <Card className="glass-card">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Layers className="w-4 h-4 text-brand-400" />
                Active Pricing & Discount Rules
              </CardTitle>
              <CardDescription>Rules evaluated automatically by CPQ quote builder during configuration</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              {isLoading ? (
                <div className="py-20 flex justify-center">
                  <Spinner size="lg" className="text-brand-400" />
                </div>
              ) : ruleList.length === 0 ? (
                <div className="py-16 text-center text-xs text-slate-500">No active pricing rules configured.</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-950/60 text-slate-400 font-mono border-b border-slate-800">
                      <tr>
                        <th className="py-2.5 px-3">Rule Name</th>
                        <th className="py-2.5 px-3">Type</th>
                        <th className="py-2.5 px-3">Threshold</th>
                        <th className="py-2.5 px-3">Discount</th>
                        <th className="py-2.5 px-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60">
                      {ruleList.map((r) => (
                        <tr key={r.id} className="hover:bg-slate-850/40 transition">
                          <td className="py-3 px-3">
                            <div className="font-bold text-white text-xs">{r.name}</div>
                            {r.description && <p className="text-[10px] text-slate-400 mt-0.5">{r.description}</p>}
                          </td>
                          <td className="py-3 px-3">
                            <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800 font-mono text-[10px] text-brand-300">
                              {r.rule_type}
                            </span>
                          </td>
                          <td className="py-3 px-3 font-mono text-slate-300 text-[11px]">&gt;= {r.min_quantity} Units</td>
                          <td className="py-3 px-3 font-mono text-emerald-400 font-bold text-xs">{r.discount_percentage}%</td>
                          <td className="py-3 px-3 text-right">
                            <button
                              onClick={() => deleteMutation.mutate(r.id)}
                              className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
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

        {/* Right 5 Cols: Interactive Quote Pricing Sandbox */}
        <div className="lg:col-span-5 space-y-4">
          <Card className="glass-card">
            <CardHeader className="pb-3 border-b border-slate-800 bg-slate-950/40">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Calculator className="w-4 h-4 text-brand-400" />
                  <CardTitle className="text-sm">Live CPQ Pricing Sandbox</CardTitle>
                </div>
                <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                  Real-time Simulation
                </span>
              </div>
            </CardHeader>

            <CardContent className="p-4 space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 mb-1">Order Quantity (Seats)</label>
                  <input
                    type="number"
                    value={simQty}
                    onChange={(e) => setSimQty(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 font-mono text-white text-xs focus:outline-none focus:border-brand-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 mb-1">Unit Price ($ USD)</label>
                  <input
                    type="number"
                    value={simUnitPrice}
                    onChange={(e) => setSimUnitPrice(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 font-mono text-white text-xs focus:outline-none focus:border-brand-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 mb-1">Customer Tier</label>
                  <select
                    value={simTier}
                    onChange={(e) => setSimTier(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-white text-xs focus:outline-none focus:border-brand-500"
                  >
                    <option value="ENTERPRISE">Enterprise (12% Disc)</option>
                    <option value="GROWTH">Growth (7.5% Disc)</option>
                    <option value="MID_MARKET">Mid-Market (5% Disc)</option>
                    <option value="STANDARD">Standard</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-400 mb-1">Contract Term</label>
                  <select
                    value={simYears}
                    onChange={(e) => setSimYears(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-white text-xs focus:outline-none focus:border-brand-500"
                  >
                    <option value={1}>1 Year Term</option>
                    <option value={2}>2 Years (+5% Multi-Year)</option>
                    <option value={3}>3 Years (+10% Multi-Year)</option>
                    <option value={5}>5 Years (+20% Multi-Year)</option>
                  </select>
                </div>
              </div>

              {simResult && (
                <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                  <div className="flex justify-between text-slate-400">
                    <span>Gross Subtotal:</span>
                    <span className="font-mono text-white">${simResult.subtotal.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-emerald-400">
                    <span>Applied Discounts ({simResult.effective_discount_percentage}%):</span>
                    <span className="font-mono">-${simResult.total_discount_amount.toLocaleString()}</span>
                  </div>
                  <div className="pt-2 border-t border-slate-800 flex justify-between font-bold text-sm">
                    <span className="text-white">Net Contract Total:</span>
                    <span className="font-mono text-brand-300">${simResult.net_total.toLocaleString()}</span>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Bottom Section: Sales Rep Commission & Quota Accelerator Calculator */}
      <Card className="glass-card">
        <CardHeader className="pb-3 border-b border-slate-800 bg-slate-950/40">
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-brand-400" />
            <div>
              <CardTitle className="text-base">Sales Commission & Tiered Quota Accelerator Engine</CardTitle>
              <CardDescription>
                Live calculation of rep commission payouts with 100% quota cliff gates and SPIFF incentive bonuses
              </CardDescription>
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-4 space-y-4 text-xs">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-slate-400 mb-1">Closed Deal ARR ($ USD)</label>
              <input
                type="number"
                value={closedDealAmount}
                onChange={(e) => setClosedDealAmount(Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 font-mono text-white text-xs focus:outline-none focus:border-brand-500"
              />
            </div>

            <div>
              <label className="block text-slate-400 mb-1">Rep Current Quota Attainment YTD ($ USD)</label>
              <input
                type="number"
                value={currentAttainment}
                onChange={(e) => setCurrentAttainment(Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 font-mono text-white text-xs focus:outline-none focus:border-brand-500"
              />
            </div>
          </div>

          {commResult && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
              <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800">
                <span className="text-[10px] text-slate-400">Post-Deal Attainment</span>
                <p className="text-base font-bold text-white font-mono mt-0.5">{commResult.attainment_percentage}%</p>
              </div>

              <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800">
                <span className="text-[10px] text-slate-400">Base Commission (10%)</span>
                <p className="text-base font-bold text-slate-300 font-mono mt-0.5">
                  ${commResult.base_commission.toLocaleString()}
                </p>
              </div>

              <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800">
                <span className="text-[10px] text-slate-400">Accelerator Payout (15%)</span>
                <p className="text-base font-bold text-amber-400 font-mono mt-0.5">
                  ${commResult.accelerated_commission.toLocaleString()}
                </p>
              </div>

              <div className="p-3 rounded-xl bg-brand-950/40 border border-brand-500/30">
                <span className="text-[10px] text-brand-300 font-bold">Total Rep Payout</span>
                <p className="text-base font-bold text-emerald-400 font-mono mt-0.5">
                  ${commResult.total_payout.toLocaleString()}
                </p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* New Pricing Rule Modal */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
              <div className="flex items-center gap-2">
                <Tag className="w-4 h-4 text-brand-400" />
                <h3 className="text-sm font-bold text-white">Create Pricing Rule</h3>
              </div>
              <button onClick={() => setIsCreateModalOpen(false)} className="p-1 rounded-lg text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="p-5 space-y-4 text-xs">
              <div>
                <label className="block text-slate-400 mb-1 font-medium">Rule Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Mid-Market Volume Discount Tier"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-brand-500"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1 font-medium">Rule Type</label>
                <select
                  value={ruleType}
                  onChange={(e) => setRuleType(e.target.value as any)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-brand-500"
                >
                  <option value="VOLUME_TIERED">Volume Tiered Discount</option>
                  <option value="BUNDLE_DISCOUNT">Product Suite Bundle</option>
                  <option value="MULTI_YEAR_PREPAY">Multi-Year Prepay Incentive</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-400 mb-1 font-medium">Min Quantity Threshold</label>
                  <input
                    type="number"
                    value={minQty}
                    onChange={(e) => setMinQty(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-brand-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 mb-1 font-medium">Discount Percentage (%)</label>
                  <input
                    type="number"
                    value={discountPct}
                    onChange={(e) => setDiscountPct(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-brand-500"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
                <Button variant="secondary" size="sm" type="button" onClick={() => setIsCreateModalOpen(false)}>
                  Cancel
                </Button>
                <Button variant="primary" size="sm" type="submit" disabled={createMutation.isPending || !name.trim()}>
                  {createMutation.isPending ? <Spinner size="sm" /> : <Plus className="w-3.5 h-3.5 mr-1" />}
                  <span>Save Rule</span>
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
