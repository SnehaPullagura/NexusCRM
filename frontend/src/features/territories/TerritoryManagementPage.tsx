import React, { useState } from 'react';
import {
  Globe,
  Plus,
  DollarSign,
  TrendingUp,
  MapPin,
  Trash2,
  X,
  Award,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';

interface Territory {
  id: string;
  name: string;
  region: string;
  lead_rep: string;
  annual_quota: number;
  attainment_arr: number;
  assigned_accounts: number;
  coverage_countries: string[];
}

const SAMPLE_TERRITORIES: Territory[] = [
  {
    id: 'ter_1',
    name: 'North America — US West & Bay Area',
    region: 'AMER',
    lead_rep: 'Sarah Jenkins (VP Enterprise)',
    annual_quota: 4500000,
    attainment_arr: 3820000,
    assigned_accounts: 142,
    coverage_countries: ['US (CA, WA, OR, NV, AZ)'],
  },
  {
    id: 'ter_2',
    name: 'North America — US East & Financial Hub',
    region: 'AMER',
    lead_rep: 'Michael Chang (Director Sales)',
    annual_quota: 5200000,
    attainment_arr: 4950000,
    assigned_accounts: 188,
    coverage_countries: ['US (NY, MA, NJ, CT, DC)', 'Canada'],
  },
  {
    id: 'ter_3',
    name: 'EMEA — UK, Nordics & DACH Enterprise',
    region: 'EMEA',
    lead_rep: 'Elena Rostova (Regional Director)',
    annual_quota: 3800000,
    attainment_arr: 3120000,
    assigned_accounts: 96,
    coverage_countries: ['United Kingdom', 'Germany', 'Sweden', 'Switzerland'],
  },
  {
    id: 'ter_4',
    name: 'APAC — Japan, Singapore & ANZ Growth',
    region: 'APAC',
    lead_rep: 'Kenji Takahashi (Head of APAC)',
    annual_quota: 2600000,
    attainment_arr: 2180000,
    assigned_accounts: 74,
    coverage_countries: ['Japan', 'Singapore', 'Australia', 'New Zealand'],
  },
];

export const TerritoryManagementPage: React.FC = () => {
  const [territories, setTerritories] = useState<Territory[]>(SAMPLE_TERRITORIES);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [region, setRegion] = useState('AMER');
  const [leadRep, setLeadRep] = useState('');
  const [quota, setQuota] = useState('1500000');
  const [countries, setCountries] = useState('United States, Canada');

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const newTer: Territory = {
      id: `ter_${Date.now()}`,
      name,
      region,
      lead_rep: leadRep || 'Unassigned',
      annual_quota: parseFloat(quota) || 1000000,
      attainment_arr: 0,
      assigned_accounts: 0,
      coverage_countries: countries.split(',').map((c) => c.trim()),
    };

    setTerritories([...territories, newTer]);
    setIsModalOpen(false);
    setName('');
    setLeadRep('');
  };

  const handleDelete = (id: string) => {
    setTerritories(territories.filter((t) => t.id !== id));
  };

  const totalQuota = territories.reduce((sum, t) => sum + t.annual_quota, 0);
  const totalAttainment = territories.reduce((sum, t) => sum + t.attainment_arr, 0);
  const overallAttainmentRate = ((totalAttainment / (totalQuota || 1)) * 100).toFixed(1);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
            <Globe className="w-7 h-7 text-brand-400" />
            Global Sales Territory & Quota Management
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Define regional boundaries, allocate sales representative quotas, and automate account assignment rules
          </p>
        </div>

        <Button variant="primary" size="sm" onClick={() => setIsModalOpen(true)} className="flex items-center gap-2">
          <Plus className="w-3.5 h-3.5" />
          <span>Add Territory</span>
        </Button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="glass-card">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-[11px] font-medium text-slate-400">Total Global Quota</p>
              <p className="text-xl font-bold text-white font-mono mt-1">${(totalQuota / 1000000).toFixed(2)}M</p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-brand-500/10 border border-brand-500/20 flex items-center justify-center text-brand-400">
              <DollarSign className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-[11px] font-medium text-slate-400">Closed ARR Attainment</p>
              <p className="text-xl font-bold text-emerald-400 font-mono mt-1">${(totalAttainment / 1000000).toFixed(2)}M</p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
              <TrendingUp className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-[11px] font-medium text-slate-400">Global Quota Attainment</p>
              <p className="text-xl font-bold text-cyan-400 font-mono mt-1">{overallAttainmentRate}%</p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400">
              <Award className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Territory Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {territories.map((t) => {
          const attainmentPct = Math.round((t.attainment_arr / (t.annual_quota || 1)) * 100);
          return (
            <Card key={t.id} className="glass-card flex flex-col justify-between">
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-brand-500/10 text-brand-400 border border-brand-500/20">
                    {t.region}
                  </span>
                  <button
                    onClick={() => handleDelete(t.id)}
                    className="p-1 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <CardTitle className="text-sm mt-1">{t.name}</CardTitle>
                <CardDescription className="text-xs flex items-center gap-1.5 mt-0.5">
                  <MapPin className="w-3 h-3 text-slate-500" />
                  <span>{t.lead_rep}</span>
                </CardDescription>
              </CardHeader>

              <CardContent className="space-y-3 pt-2 text-xs">
                <div>
                  <div className="flex justify-between text-[11px] font-mono text-slate-400 mb-1">
                    <span>ARR: ${(t.attainment_arr / 1000).toLocaleString()}k</span>
                    <span>Target: ${(t.annual_quota / 1000).toLocaleString()}k ({attainmentPct}%)</span>
                  </div>
                  <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        attainmentPct >= 100
                          ? 'bg-emerald-400'
                          : attainmentPct >= 75
                          ? 'bg-brand-400'
                          : 'bg-amber-400'
                      }`}
                      style={{ width: `${Math.min(attainmentPct, 100)}%` }}
                    />
                  </div>
                </div>

                <div className="p-2.5 rounded-xl bg-slate-950/60 border border-slate-800/80 flex items-center justify-between text-[11px]">
                  <span className="text-slate-400">Assigned Accounts</span>
                  <span className="font-mono font-bold text-white">{t.assigned_accounts} Accounts</span>
                </div>

                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-slate-500 uppercase">Coverage Scope</span>
                  <div className="flex flex-wrap gap-1">
                    {t.coverage_countries.map((c, i) => (
                      <span
                        key={i}
                        className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-[10px] text-slate-300"
                      >
                        {c}
                      </span>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Add Territory Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
              <div className="flex items-center gap-2">
                <Globe className="w-4 h-4 text-brand-400" />
                <h3 className="text-sm font-bold text-white">Define Sales Territory</h3>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="p-1 rounded-lg text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="p-5 space-y-4 text-xs">
              <div>
                <label className="block text-slate-400 mb-1 font-medium">Territory Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. North America — Enterprise Mid-Atlantic"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-brand-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-400 mb-1 font-medium">Global Region</label>
                  <select
                    value={region}
                    onChange={(e) => setRegion(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-brand-500"
                  >
                    <option value="AMER">AMER (Americas)</option>
                    <option value="EMEA">EMEA (Europe, Middle East, Africa)</option>
                    <option value="APAC">APAC (Asia-Pacific)</option>
                    <option value="LATAM">LATAM (Latin America)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-400 mb-1 font-medium">Annual Quota ($ USD)</label>
                  <input
                    type="number"
                    value={quota}
                    onChange={(e) => setQuota(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-brand-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-400 mb-1 font-medium">Territory Lead / VP</label>
                <input
                  type="text"
                  placeholder="e.g. Rachel Adams (Regional Director)"
                  value={leadRep}
                  onChange={(e) => setLeadRep(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-brand-500"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1 font-medium">Countries / States (Comma-separated)</label>
                <input
                  type="text"
                  value={countries}
                  onChange={(e) => setCountries(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-brand-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
                <Button variant="secondary" size="sm" type="button" onClick={() => setIsModalOpen(false)}>
                  Cancel
                </Button>
                <Button variant="primary" size="sm" type="submit" disabled={!name.trim()}>
                  <Plus className="w-3.5 h-3.5 mr-1" />
                  <span>Create Territory</span>
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
