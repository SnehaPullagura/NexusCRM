import React, { useState } from 'react';
import {
  Handshake,
  Plus,
  DollarSign,
  Award,
  Lock,
  Search,
  X,
  ShieldCheck,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';

interface PartnerDeal {
  id: string;
  partner_name: string;
  partner_tier: 'GLOBAL_SI' | 'STRATEGIC_ISV' | 'REGIONAL_VAR' | 'AGENCY';
  deal_title: string;
  customer_name: string;
  deal_amount: number;
  revenue_share_pct: number;
  protection_status: 'PROTECTED_ACTIVE' | 'PENDING_APPROVAL' | 'EXPIRED';
  registered_at: string;
}

const SAMPLE_PARTNER_DEALS: PartnerDeal[] = [
  {
    id: 'pdeal_1',
    partner_name: 'Accenture Cloud Solutions',
    partner_tier: 'GLOBAL_SI',
    deal_title: 'Global Manufacturing ERP to CRM Migration',
    customer_name: 'Hitachi Industrial Global',
    deal_amount: 850000,
    revenue_share_pct: 20,
    protection_status: 'PROTECTED_ACTIVE',
    registered_at: '2026-08-20',
  },
  {
    id: 'pdeal_2',
    partner_name: 'Deloitte Digital Consulting',
    partner_tier: 'GLOBAL_SI',
    deal_title: 'Omnichannel Banking CRM Transformation',
    customer_name: 'Santander Consumer US',
    deal_amount: 1200000,
    revenue_share_pct: 25,
    protection_status: 'PROTECTED_ACTIVE',
    registered_at: '2026-08-22',
  },
  {
    id: 'pdeal_3',
    partner_name: 'Slalom Consulting Technologies',
    partner_tier: 'REGIONAL_VAR',
    deal_title: 'Healthcare AI Patient Scheduling & Intake',
    customer_name: 'Kaiser Regional Health',
    deal_amount: 450000,
    revenue_share_pct: 15,
    protection_status: 'PENDING_APPROVAL',
    registered_at: '2026-08-26',
  },
];

export const PartnerPortalPage: React.FC = () => {
  const [deals, setDeals] = useState<PartnerDeal[]>(SAMPLE_PARTNER_DEALS);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchFilter, setSearchFilter] = useState('');

  // Form states
  const [partnerName, setPartnerName] = useState('');
  const [partnerTier, setPartnerTier] = useState<'GLOBAL_SI' | 'STRATEGIC_ISV' | 'REGIONAL_VAR' | 'AGENCY'>('GLOBAL_SI');
  const [dealTitle, setDealTitle] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [dealAmount, setDealAmount] = useState('500000');
  const [revShare, setRevShare] = useState('20');

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!partnerName.trim() || !dealTitle.trim() || !customerName.trim()) return;

    const newDeal: PartnerDeal = {
      id: `pdeal_${Date.now()}`,
      partner_name: partnerName,
      partner_tier: partnerTier,
      deal_title: dealTitle,
      customer_name: customerName,
      deal_amount: parseFloat(dealAmount) || 100000,
      revenue_share_pct: parseFloat(revShare) || 15,
      protection_status: 'PROTECTED_ACTIVE',
      registered_at: new Date().toISOString().split('T')[0],
    };

    setDeals([newDeal, ...deals]);
    setIsModalOpen(false);
    setPartnerName('');
    setDealTitle('');
    setCustomerName('');
  };

  const totalPartnerPipeline = deals.reduce((sum, d) => sum + d.deal_amount, 0);
  const activeProtectedCount = deals.filter((d) => d.protection_status === 'PROTECTED_ACTIVE').length;

  const filteredDeals = deals.filter(
    (d) =>
      d.partner_name.toLowerCase().includes(searchFilter.toLowerCase()) ||
      d.deal_title.toLowerCase().includes(searchFilter.toLowerCase()) ||
      d.customer_name.toLowerCase().includes(searchFilter.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
            <Handshake className="w-7 h-7 text-brand-400" />
            Channel Partner & Co-Sell Deal Registration
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Manage partner tier alliances, lock deal registration protection windows, and compute co-sell commission splits
          </p>
        </div>

        <Button variant="primary" size="sm" onClick={() => setIsModalOpen(true)} className="flex items-center gap-2">
          <Plus className="w-3.5 h-3.5" />
          <span>Register Partner Deal</span>
        </Button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="glass-card">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-[11px] font-medium text-slate-400">Total Co-Sell Pipeline</p>
              <p className="text-xl font-bold text-white font-mono mt-1">
                ${(totalPartnerPipeline / 1000000).toFixed(2)}M
              </p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-brand-500/10 border border-brand-500/20 flex items-center justify-center text-brand-400">
              <DollarSign className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-[11px] font-medium text-slate-400">Protected Registrations</p>
              <p className="text-xl font-bold text-emerald-400 font-mono mt-1">{activeProtectedCount} Deals Active</p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
              <Lock className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-[11px] font-medium text-slate-400">Partner Ecosystem Tiers</p>
              <p className="text-xl font-bold text-cyan-400 font-mono mt-1">4 Tiers Active</p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400">
              <Award className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Deals Table */}
      <Card className="glass-card">
        <CardHeader className="pb-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <CardTitle className="text-base">Registered Partner Opportunities</CardTitle>
              <CardDescription>Opportunity protection ledger, revenue share splits, and verification state</CardDescription>
            </div>
            <div className="relative w-full sm:w-64">
              <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-500" />
              <input
                type="text"
                placeholder="Search partner or customer..."
                value={searchFilter}
                onChange={(e) => setSearchFilter(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-8 pr-3 py-1.5 text-xs text-white focus:outline-none focus:border-brand-500"
              />
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950/60 text-slate-400 font-mono border-b border-slate-800">
                <tr>
                  <th className="py-3 px-4">Partner & Tier</th>
                  <th className="py-3 px-4">Opportunity & Customer</th>
                  <th className="py-3 px-4">Deal Value</th>
                  <th className="py-3 px-4">Rev Share</th>
                  <th className="py-3 px-4">Protection Status</th>
                  <th className="py-3 px-4">Registered</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {filteredDeals.map((d) => (
                  <tr key={d.id} className="hover:bg-slate-850/40 transition">
                    <td className="py-3 px-4">
                      <div className="font-bold text-white text-xs">{d.partner_name}</div>
                      <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800 font-mono text-[10px] text-brand-300 mt-0.5">
                        {d.partner_tier.replace(/_/g, ' ')}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-bold text-slate-200 text-xs">{d.deal_title}</div>
                      <div className="text-[11px] text-slate-400 mt-0.5">Account: {d.customer_name}</div>
                    </td>
                    <td className="py-3 px-4 font-mono font-bold text-white">
                      ${d.deal_amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </td>
                    <td className="py-3 px-4 font-mono font-bold text-emerald-400">{d.revenue_share_pct}% Split</td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          d.protection_status === 'PROTECTED_ACTIVE'
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                            : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                        }`}
                      >
                        <ShieldCheck className="w-3 h-3" />
                        {d.protection_status}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-400">{d.registered_at}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Register Deal Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
              <div className="flex items-center gap-2">
                <Handshake className="w-4 h-4 text-brand-400" />
                <h3 className="text-sm font-bold text-white">Register Co-Sell Opportunity</h3>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="p-1 rounded-lg text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="p-5 space-y-4 text-xs">
              <div>
                <label className="block text-slate-400 mb-1 font-medium">Alliance Partner Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. PwC Advisory & Consulting"
                  value={partnerName}
                  onChange={(e) => setPartnerName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-brand-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-400 mb-1 font-medium">Partner Tier</label>
                  <select
                    value={partnerTier}
                    onChange={(e) => setPartnerTier(e.target.value as any)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-brand-500"
                  >
                    <option value="GLOBAL_SI">Global System Integrator (GSI)</option>
                    <option value="STRATEGIC_ISV">Strategic ISV Alliance</option>
                    <option value="REGIONAL_VAR">Regional Value-Added Reseller</option>
                    <option value="AGENCY">Agency Partner</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-400 mb-1 font-medium">Revenue Share Split (%)</label>
                  <input
                    type="number"
                    value={revShare}
                    onChange={(e) => setRevShare(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-brand-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-400 mb-1 font-medium">Opportunity Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Global Financial Services CRM Replacement"
                  value={dealTitle}
                  onChange={(e) => setDealTitle(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-brand-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-400 mb-1 font-medium">Customer Account *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. BNP Paribas Global"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-brand-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 mb-1 font-medium">Estimated Deal ARR ($)</label>
                  <input
                    type="number"
                    value={dealAmount}
                    onChange={(e) => setDealAmount(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-brand-500"
                  />
                </div>
              </div>

              <div className="p-3 rounded-xl bg-brand-500/10 border border-brand-500/20 text-brand-200 text-[11px] flex items-center gap-2">
                <Lock className="w-4 h-4 text-brand-400 shrink-0" />
                <span>Submitted registration locks 90-day exclusivity window for this customer account.</span>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
                <Button variant="secondary" size="sm" type="button" onClick={() => setIsModalOpen(false)}>
                  Cancel
                </Button>
                <Button variant="primary" size="sm" type="submit" disabled={!partnerName.trim() || !dealTitle.trim()}>
                  <Plus className="w-3.5 h-3.5 mr-1" />
                  <span>Lock & Register Deal</span>
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
