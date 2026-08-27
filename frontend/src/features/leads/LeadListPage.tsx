import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { pipelineService } from '../../services/pipelineService';
import { Lead, LeadStatus } from '../../types/pipeline';
import {
  UserCheck,
  UserPlus,
  Search,
  ArrowRight,
  TrendingUp,
  Sparkles,
  Zap,
  Target,
  Mail,
  Building2,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Table, TableBody, TableCell, TableHead, TableHeaderCell, TableRow } from '../../components/ui/Table';
import { Spinner } from '../../components/ui/Spinner';
import { CreateLeadModal } from './CreateLeadModal';
import { ConvertLeadModal } from './ConvertLeadModal';

export const LeadListPage: React.FC = () => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<LeadStatus | 'ALL'>('ALL');
  const [createModalOpen, setCreateModalOpen] = useState(false);

  // Conversion modal
  const [convertModalOpen, setConvertModalOpen] = useState(false);
  const [selectedLeadForConvert, setSelectedLeadForConvert] = useState<Lead | null>(null);

  // 1. Fetch Lead Stats
  const { data: stats } = useQuery({
    queryKey: ['lead-stats'],
    queryFn: () => pipelineService.getLeadStats(),
  });

  // 2. Fetch Leads List
  const { data: leadsData, isLoading, refetch } = useQuery({
    queryKey: ['leads-list', search, statusFilter],
    queryFn: () =>
      pipelineService.listLeads({
        page: 1,
        page_size: 50,
        search: search || undefined,
        status: statusFilter === 'ALL' ? undefined : statusFilter,
      }),
  });

  const leads = leadsData?.data || [];

  const getStatusBadge = (status: LeadStatus) => {
    switch (status) {
      case 'NEW':
        return <Badge variant="info" size="sm">New</Badge>;
      case 'CONTACTED':
        return <Badge variant="neutral" size="sm">Contacted</Badge>;
      case 'QUALIFIED':
        return <Badge variant="success" size="sm">Qualified</Badge>;
      case 'CONVERTED':
        return <Badge variant="purple" size="sm">Converted</Badge>;
      case 'UNQUALIFIED':
        return <Badge variant="danger" size="sm">Unqualified</Badge>;
      default:
        return <Badge variant="default" size="sm">{status}</Badge>;
    }
  };

  const getScoreBadge = (score: number) => {
    if (score >= 75) {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
          <Zap className="w-3 h-3 text-emerald-400" />
          {score}
        </span>
      );
    }
    if (score >= 50) {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-amber-500/15 text-amber-400 border border-amber-500/30">
          <Zap className="w-3 h-3 text-amber-400" />
          {score}
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-slate-800 text-slate-400 border border-slate-700">
        <Zap className="w-3 h-3 text-slate-500" />
        {score}
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
            <Target className="w-6 h-6 text-brand-400" />
            Lead Lifecycle & Qualification
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Capture prospects, heuristic lead scoring, qualification stages, and 1-click deal conversions
          </p>
        </div>
        <Button
          variant="primary"
          size="sm"
          leftIcon={<UserPlus className="w-3.5 h-3.5" />}
          onClick={() => setCreateModalOpen(true)}
        >
          Capture Lead
        </Button>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="glass-card">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-400 font-medium">Total Inbound Leads</p>
              <p className="text-xl font-bold text-white mt-0.5">{stats?.total_leads || 0}</p>
            </div>
            <div className="p-2.5 rounded-xl bg-brand-500/10 border border-brand-500/20 text-brand-400">
              <Target className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-400 font-medium">Qualified Leads</p>
              <p className="text-xl font-bold text-emerald-400 mt-0.5">{stats?.qualified_leads || 0}</p>
            </div>
            <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
              <UserCheck className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-400 font-medium">Converted to Customers</p>
              <p className="text-xl font-bold text-purple-400 mt-0.5">{stats?.converted_leads || 0}</p>
            </div>
            <div className="p-2.5 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-400">
              <TrendingUp className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-400 font-medium">Avg Lead Score</p>
              <p className="text-xl font-bold text-cyan-400 mt-0.5">
                {stats?.average_score ? `${stats.average_score}/100` : '50.0'}
              </p>
            </div>
            <div className="p-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400">
              <Sparkles className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filter / Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-slate-900/60 p-3 rounded-xl border border-slate-800">
        <div className="relative w-full sm:w-80">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search leads by name, email, company..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-brand-500"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as any)}
            className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-300 focus:border-brand-500 focus:outline-none"
          >
            <option value="ALL">All Statuses</option>
            <option value="NEW">New</option>
            <option value="CONTACTED">Contacted</option>
            <option value="QUALIFIED">Qualified</option>
            <option value="CONVERTED">Converted</option>
            <option value="UNQUALIFIED">Unqualified</option>
          </select>
        </div>
      </div>

      {/* Leads Table */}
      <Card className="glass-card">
        <CardHeader>
          <CardTitle className="text-base">
            All Leads ({leadsData?.meta?.total_items || leads.length})
          </CardTitle>
          <CardDescription>Inbound prospects and qualification scoring queue</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="py-12 flex justify-center">
              <Spinner size="lg" className="text-brand-400" />
            </div>
          ) : leads.length === 0 ? (
            <div className="text-center py-12 text-slate-400 text-xs space-y-2">
              <Target className="w-8 h-8 mx-auto text-slate-600" />
              <p>No leads found matching your search criteria.</p>
              <Button
                variant="outline"
                size="sm"
                className="mt-2"
                onClick={() => setCreateModalOpen(true)}
              >
                Capture First Lead
              </Button>
            </div>
          ) : (
            <Table>
              <TableHead>
                <TableRow>
                  <TableHeaderCell>Lead / Contact</TableHeaderCell>
                  <TableHeaderCell>Company</TableHeaderCell>
                  <TableHeaderCell>Status</TableHeaderCell>
                  <TableHeaderCell>Budget ($)</TableHeaderCell>
                  <TableHeaderCell>Lead Score</TableHeaderCell>
                  <TableHeaderCell className="text-right">Actions</TableHeaderCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {leads.map((lead) => (
                  <TableRow key={lead.id}>
                    <TableCell>
                      <div>
                        <p className="text-xs font-semibold text-slate-100">{lead.full_name}</p>
                        <div className="flex items-center gap-2 text-[11px] text-slate-400">
                          <span className="flex items-center gap-1">
                            <Mail className="w-3 h-3 text-slate-500" />
                            {lead.email}
                          </span>
                        </div>
                      </div>
                    </TableCell>

                    <TableCell>
                      <div className="flex items-center gap-1.5 text-xs text-slate-200 font-medium">
                        <Building2 className="w-3.5 h-3.5 text-slate-400" />
                        <span>{lead.company_name}</span>
                      </div>
                      <p className="text-[11px] text-slate-400">{lead.job_title || 'Lead'}</p>
                    </TableCell>

                    <TableCell>{getStatusBadge(lead.status)}</TableCell>

                    <TableCell className="text-xs text-slate-200 font-semibold font-mono">
                      ${lead.estimated_budget.toLocaleString()}
                    </TableCell>

                    <TableCell>{getScoreBadge(lead.score)}</TableCell>

                    <TableCell className="text-right">
                      {lead.status === 'CONVERTED' ? (
                        <span className="text-xs text-slate-500 italic">Converted</span>
                      ) : (
                        <Button
                          variant="primary"
                          size="sm"
                          rightIcon={<ArrowRight className="w-3 h-3" />}
                          onClick={() => {
                            setSelectedLeadForConvert(lead);
                            setConvertModalOpen(true);
                          }}
                        >
                          Convert Lead
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Create Lead Modal */}
      <CreateLeadModal
        isOpen={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        onSuccess={() => refetch()}
      />

      {/* Convert Lead Modal */}
      <ConvertLeadModal
        isOpen={convertModalOpen}
        onClose={() => {
          setConvertModalOpen(false);
          setSelectedLeadForConvert(null);
        }}
        onSuccess={() => refetch()}
        lead={selectedLeadForConvert}
      />
    </div>
  );
};
