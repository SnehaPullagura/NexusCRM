import React, { useState } from 'react';
import {
  Mail,
  Plus,
  Send,
  Sparkles,
  Eye,
  MousePointer,
  Trash2,
  X,
  BarChart3,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';

interface Campaign {
  id: string;
  name: string;
  subject: string;
  audience_segment: string;
  status: 'DRAFT' | 'ACTIVE' | 'COMPLETED' | 'PAUSED';
  recipients_count: number;
  open_rate: number;
  click_rate: number;
  sent_at?: string;
}

const SAMPLE_CAMPAIGNS: Campaign[] = [
  {
    id: 'camp_1',
    name: 'Q3 Enterprise Product Launch Cadence',
    subject: 'Introducing NexusCRM Autonomous Copilot & Forecasting',
    audience_segment: 'Tier-1 Enterprise Accounts (ARR > $100k)',
    status: 'ACTIVE',
    recipients_count: 2450,
    open_rate: 46.8,
    click_rate: 18.2,
    sent_at: '2026-08-25',
  },
  {
    id: 'camp_2',
    name: 'Inbound Demo Meeting Follow-up Sequence',
    subject: 'Your NexusCRM Sandbox & Architecture Deep Dive',
    audience_segment: 'Recent Demo Requests (Last 14 Days)',
    status: 'ACTIVE',
    recipients_count: 820,
    open_rate: 62.4,
    click_rate: 34.1,
    sent_at: '2026-08-26',
  },
  {
    id: 'camp_3',
    name: 'Customer Renewal & Growth Expansion',
    subject: 'Exclusive Year-2 Renewal Incentive & Seat Upgrades',
    audience_segment: 'Contracts Expiring in 60 Days',
    status: 'COMPLETED',
    recipients_count: 310,
    open_rate: 78.5,
    click_rate: 42.0,
    sent_at: '2026-08-20',
  },
];

const EMAIL_TEMPLATES = [
  {
    id: 'tpl_post_demo',
    name: 'Executive Demo Summary',
    category: 'Sales Outreach',
    preview: 'Hi {{first_name}}, thank you for taking the time to explore NexusCRM today...',
  },
  {
    id: 'tpl_renewal',
    name: 'Annual Contract Renewal Proposal',
    category: 'Customer Success',
    preview: 'Hi {{first_name}}, as we approach the anniversary of our partnership...',
  },
  {
    id: 'tpl_cold_sdr',
    name: 'B2B Revenue Intelligence Cold Outreach',
    category: 'Inbound SDR',
    preview: 'Hi {{first_name}}, noticed that {{company}} is scaling sales operations...',
  },
  {
    id: 'tpl_reengagement',
    name: 'Stalled Deal Re-engagement Hook',
    category: 'Pipeline Acceleration',
    preview: 'Hi {{first_name}}, wanted to circle back regarding our previous proposal...',
  },
];

export const EmailCampaignsPage: React.FC = () => {
  const [campaigns, setCampaigns] = useState<Campaign[]>(SAMPLE_CAMPAIGNS);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [subject, setSubject] = useState('');
  const [audience, setAudience] = useState('All Customers');

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !subject.trim()) return;

    const newCamp: Campaign = {
      id: `camp_${Date.now()}`,
      name,
      subject,
      audience_segment: audience,
      status: 'ACTIVE',
      recipients_count: 500,
      open_rate: 0,
      click_rate: 0,
      sent_at: new Date().toISOString().split('T')[0],
    };

    setCampaigns([newCamp, ...campaigns]);
    setIsModalOpen(false);
    setName('');
    setSubject('');
  };

  const handleDelete = (id: string) => {
    setCampaigns(campaigns.filter((c) => c.id !== id));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
            <Mail className="w-7 h-7 text-brand-400" />
            Omnichannel Email Marketing & Sales Sequences
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Design targeted outbound cadences, track real-time open and click telemetry, and automate lead nurturing
          </p>
        </div>

        <Button variant="primary" size="sm" onClick={() => setIsModalOpen(true)} className="flex items-center gap-2">
          <Plus className="w-3.5 h-3.5" />
          <span>New Email Campaign</span>
        </Button>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <Card className="glass-card">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-[11px] font-medium text-slate-400">Total Delivered</p>
              <p className="text-xl font-bold text-white font-mono mt-1">3,580</p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-brand-500/10 border border-brand-500/20 flex items-center justify-center text-brand-400">
              <Send className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-[11px] font-medium text-slate-400">Average Open Rate</p>
              <p className="text-xl font-bold text-emerald-400 font-mono mt-1">54.2%</p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
              <Eye className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-[11px] font-medium text-slate-400">Click-Through Rate</p>
              <p className="text-xl font-bold text-cyan-400 font-mono mt-1">26.8%</p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400">
              <MousePointer className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-[11px] font-medium text-slate-400">Active Sequences</p>
              <p className="text-xl font-bold text-purple-400 font-mono mt-1">{campaigns.length} Running</p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400">
              <BarChart3 className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Campaigns Table */}
      <Card className="glass-card">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Active Campaigns & Sequences</CardTitle>
          <CardDescription>Live outbound sales sequences and engagement analytics</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950/60 text-slate-400 font-mono border-b border-slate-800">
                <tr>
                  <th className="py-3 px-4">Campaign Name & Subject</th>
                  <th className="py-3 px-4">Audience Segment</th>
                  <th className="py-3 px-4">Recipients</th>
                  <th className="py-3 px-4">Open Rate</th>
                  <th className="py-3 px-4">Click Rate</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {campaigns.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-850/40 transition">
                    <td className="py-3 px-4">
                      <div className="font-bold text-white text-xs">{c.name}</div>
                      <div className="text-[11px] text-slate-400 mt-0.5">{c.subject}</div>
                    </td>
                    <td className="py-3 px-4 font-mono text-[11px] text-brand-300">{c.audience_segment}</td>
                    <td className="py-3 px-4 font-mono text-slate-300">{c.recipients_count.toLocaleString()}</td>
                    <td className="py-3 px-4 font-mono text-emerald-400 font-bold">{c.open_rate}%</td>
                    <td className="py-3 px-4 font-mono text-cyan-400 font-bold">{c.click_rate}%</td>
                    <td className="py-3 px-4">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                        {c.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right space-x-2">
                      <button
                        onClick={() => handleDelete(c.id)}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition"
                        title="Delete Campaign"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Template Gallery */}
      <div className="space-y-3">
        <h3 className="text-sm font-bold text-white flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-brand-400" />
          Pre-built Email Sequence Templates
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {EMAIL_TEMPLATES.map((t) => (
            <Card key={t.id} className="glass-card">
              <CardHeader className="pb-2">
                <span className="text-[10px] font-mono text-brand-400 font-bold uppercase">{t.category}</span>
                <CardTitle className="text-xs mt-1">{t.name}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <p className="text-[11px] text-slate-400 italic line-clamp-2">{t.preview}</p>
                <Button variant="secondary" size="sm" className="w-full text-[11px]">
                  Use Template
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* New Campaign Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-brand-400" />
                <h3 className="text-sm font-bold text-white">Create Email Sequence</h3>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="p-1 rounded-lg text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="p-5 space-y-4 text-xs">
              <div>
                <label className="block text-slate-400 mb-1 font-medium">Campaign Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Q4 Growth Acceleration Cadence"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-brand-500"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1 font-medium">Email Subject Line *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Accelerating pipeline velocity for {{company}}"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-brand-500"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1 font-medium">Target Audience Segment</label>
                <select
                  value={audience}
                  onChange={(e) => setAudience(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-brand-500"
                >
                  <option value="All Enterprise Customers">All Enterprise Customers (Tier 1)</option>
                  <option value="Recent Inbound Leads">Recent Inbound Leads (Score &gt; 60)</option>
                  <option value="Expiring Subscriptions">Expiring Subscriptions (Next 60d)</option>
                  <option value="Champions & Power Users">Champions & Power Users</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
                <Button variant="secondary" size="sm" type="button" onClick={() => setIsModalOpen(false)}>
                  Cancel
                </Button>
                <Button variant="primary" size="sm" type="submit" disabled={!name.trim() || !subject.trim()}>
                  <Send className="w-3.5 h-3.5 mr-1" />
                  <span>Launch Campaign</span>
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
