import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { pipelineService } from '../../services/pipelineService';
import {
  Briefcase,
  Plus,
  LayoutGrid,
  List,
  DollarSign,
  TrendingUp,
  Award,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Building2,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Table, TableBody, TableCell, TableHead, TableHeaderCell, TableRow } from '../../components/ui/Table';
import { Spinner } from '../../components/ui/Spinner';
import { CreateOpportunityModal } from './CreateOpportunityModal';

export const OpportunityListPage: React.FC = () => {
  const [viewMode, setViewMode] = useState<'kanban' | 'list'>('kanban');
  const [selectedPipelineId, setSelectedPipelineId] = useState<string>('');
  const [createModalOpen, setCreateModalOpen] = useState(false);

  // 1. Fetch Pipelines
  const { data: pipelines } = useQuery({
    queryKey: ['pipelines-list'],
    queryFn: async () => {
      const list = await pipelineService.listPipelines();
      if (list.length > 0 && !selectedPipelineId) {
        const def = list.find((p) => p.is_default) || list[0];
        setSelectedPipelineId(def.id);
      }
      return list;
    },
  });

  const activePipelineId = selectedPipelineId || pipelines?.[0]?.id;

  // 2. Fetch Kanban Board for Active Pipeline
  const {
    data: kanbanBoard,
    isLoading: isKanbanLoading,
    refetch: refetchKanban,
  } = useQuery({
    queryKey: ['kanban-board', activePipelineId],
    queryFn: () => pipelineService.getKanbanBoard(activePipelineId!),
    enabled: !!activePipelineId,
  });

  // 3. Fetch Pipeline Metrics
  const { data: metrics } = useQuery({
    queryKey: ['pipeline-metrics'],
    queryFn: () => pipelineService.getPipelineMetrics(),
  });

  const handleStageTransition = async (
    opportunityId: string,
    targetStageId: string,
    winLossReason?: string
  ) => {
    try {
      await pipelineService.transitionOpportunityStage(opportunityId, targetStageId, winLossReason);
      refetchKanban();
    } catch (err) {
      alert('Failed to update stage.');
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'WON':
        return <Badge variant="success" size="sm">Won</Badge>;
      case 'LOST':
        return <Badge variant="danger" size="sm">Lost</Badge>;
      default:
        return <Badge variant="info" size="sm">Open</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
            <Briefcase className="w-6 h-6 text-brand-400" />
            Revenue Pipeline & Deals
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Multi-stage pipeline management, weighted revenue forecasting, and interactive Kanban deal stages
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <Link to="/pipelines">
            <Button variant="outline" size="sm">
              Configure Pipelines
            </Button>
          </Link>
          <Button
            variant="primary"
            size="sm"
            leftIcon={<Plus className="w-3.5 h-3.5" />}
            onClick={() => setCreateModalOpen(true)}
          >
            New Deal
          </Button>
        </div>
      </div>

      {/* Revenue Forecast KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="glass-card">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-400 font-medium">Total Pipeline Value</p>
              <p className="text-xl font-bold text-white mt-0.5">
                ${((metrics?.total_pipeline_value || 0) / 1000).toLocaleString()}k
              </p>
            </div>
            <div className="p-2.5 rounded-xl bg-brand-500/10 border border-brand-500/20 text-brand-400">
              <DollarSign className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-400 font-medium">Weighted Forecast</p>
              <p className="text-xl font-bold text-cyan-400 mt-0.5">
                ${((metrics?.weighted_forecast_value || 0) / 1000).toLocaleString()}k
              </p>
            </div>
            <div className="p-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400">
              <TrendingUp className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-400 font-medium">Won Revenue</p>
              <p className="text-xl font-bold text-emerald-400 mt-0.5">
                ${((metrics?.won_revenue || 0) / 1000).toLocaleString()}k
              </p>
            </div>
            <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
              <Award className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-400 font-medium">Win Rate Ratio</p>
              <p className="text-xl font-bold text-purple-400 mt-0.5">
                {metrics?.win_rate_percentage || 0}%
              </p>
            </div>
            <div className="p-2.5 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-400">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Control Bar: Pipeline Switcher & Kanban/List Toggle */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-slate-900/60 p-3 rounded-xl border border-slate-800">
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <label className="text-xs font-semibold text-slate-300">Active Pipeline:</label>
          <select
            value={activePipelineId || ''}
            onChange={(e) => setSelectedPipelineId(e.target.value)}
            className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-100 font-medium focus:border-brand-500 focus:outline-none"
          >
            {pipelines?.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} {p.is_default ? '(Default)' : ''}
              </option>
            ))}
          </select>
        </div>

        {/* View Mode Switcher */}
        <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-lg border border-slate-800">
          <button
            onClick={() => setViewMode('kanban')}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-medium transition ${
              viewMode === 'kanban'
                ? 'bg-brand-500/20 text-brand-300 border border-brand-500/30 shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            Kanban Board
          </button>
          <button
            onClick={() => setViewMode('list')}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-medium transition ${
              viewMode === 'list'
                ? 'bg-brand-500/20 text-brand-300 border border-brand-500/30 shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <List className="w-3.5 h-3.5" />
            List View
          </button>
        </div>
      </div>

      {/* Kanban Board View */}
      {viewMode === 'kanban' && (
        <div>
          {isKanbanLoading ? (
            <div className="py-20 flex justify-center">
              <Spinner size="lg" className="text-brand-400" />
            </div>
          ) : !kanbanBoard || kanbanBoard.columns.length === 0 ? (
            <div className="text-center py-20 text-slate-400 text-xs">
              <p>No stages found for this pipeline.</p>
            </div>
          ) : (
            <div className="flex gap-4 overflow-x-auto pb-4 pt-1 items-start min-h-[550px]">
              {kanbanBoard.columns.map((col, colIdx) => (
                <div
                  key={col.stage.id}
                  className="w-72 shrink-0 rounded-2xl bg-slate-900/60 border border-slate-800/90 flex flex-col max-h-[750px] shadow-sm"
                >
                  {/* Column Header */}
                  <div className="p-3.5 border-b border-slate-800/80 bg-slate-950/40 rounded-t-2xl space-y-1">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div
                          className="w-2.5 h-2.5 rounded-full"
                          style={{ backgroundColor: col.stage.color || '#6366f1' }}
                        />
                        <h3 className="text-xs font-bold text-slate-100">{col.stage.name}</h3>
                      </div>
                      <span className="px-2 py-0.5 rounded-full bg-slate-800 text-[10px] font-bold text-slate-300 border border-slate-700">
                        {col.count}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono pt-0.5">
                      <span>${(col.total_amount / 1000).toLocaleString()}k sum</span>
                      <span className="text-cyan-400">({col.stage.win_probability}%)</span>
                    </div>
                  </div>

                  {/* Column Deals List */}
                  <div className="p-2.5 space-y-3 overflow-y-auto flex-1">
                    {col.opportunities.length === 0 ? (
                      <div className="py-8 text-center text-[11px] text-slate-500 border border-dashed border-slate-800 rounded-xl">
                        Empty stage
                      </div>
                    ) : (
                      col.opportunities.map((opp) => (
                        <div
                          key={opp.id}
                          className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 hover:border-slate-700 transition shadow-sm space-y-2.5 group"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <h4 className="text-xs font-semibold text-slate-100 leading-snug group-hover:text-brand-300 transition">
                              {opp.title}
                            </h4>
                            {getStatusBadge(opp.status)}
                          </div>

                          <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                            <Building2 className="w-3 h-3 text-slate-500" />
                            <span>{opp.customer?.name || 'Account'}</span>
                          </div>

                          <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-800/60 font-medium">
                            <span className="text-white font-bold font-mono">
                              ${opp.amount.toLocaleString()}
                            </span>
                            <span className="text-[11px] text-cyan-400 font-mono">
                              ${opp.weighted_amount.toLocaleString()} wtd
                            </span>
                          </div>

                          {/* Quick Stage Progression Buttons */}
                          <div className="pt-2 border-t border-slate-800/40 flex items-center justify-between gap-1 opacity-80 group-hover:opacity-100 transition">
                            {colIdx > 0 && (
                              <button
                                onClick={() =>
                                  handleStageTransition(
                                    opp.id,
                                    kanbanBoard.columns[colIdx - 1].stage.id
                                  )
                                }
                                title="Move Back"
                                className="p-1 rounded hover:bg-slate-800 text-slate-400 hover:text-slate-200"
                              >
                                <ArrowLeft className="w-3.5 h-3.5" />
                              </button>
                            )}

                            <div className="flex items-center gap-1 ml-auto">
                              {!col.stage.is_won_stage && !col.stage.is_lost_stage && (
                                <>
                                  {colIdx < kanbanBoard.columns.length - 1 && (
                                    <Button
                                      variant="outline"
                                      size="sm"
                                      className="h-6 px-2 text-[10px]"
                                      rightIcon={<ArrowRight className="w-3 h-3" />}
                                      onClick={() =>
                                        handleStageTransition(
                                          opp.id,
                                          kanbanBoard.columns[colIdx + 1].stage.id
                                        )
                                      }
                                    >
                                      Advance
                                    </Button>
                                  )}
                                </>
                              )}
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* List View */}
      {viewMode === 'list' && (
        <Card className="glass-card">
          <CardHeader>
            <CardTitle className="text-base">All Deals ({kanbanBoard?.total_deals_count || 0})</CardTitle>
            <CardDescription>Comprehensive opportunity ledger and stage tracking</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHead>
                <TableRow>
                  <TableHeaderCell>Deal Opportunity</TableHeaderCell>
                  <TableHeaderCell>Account</TableHeaderCell>
                  <TableHeaderCell>Stage</TableHeaderCell>
                  <TableHeaderCell>Deal Value</TableHeaderCell>
                  <TableHeaderCell>Win Probability</TableHeaderCell>
                  <TableHeaderCell>Status</TableHeaderCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {kanbanBoard?.columns
                  .flatMap((col) => col.opportunities)
                  .map((opp) => (
                    <TableRow key={opp.id}>
                      <TableCell>
                        <p className="text-xs font-semibold text-slate-100">{opp.title}</p>
                      </TableCell>
                      <TableCell>
                        <span className="text-xs text-slate-300">{opp.customer?.name || 'Account'}</span>
                      </TableCell>
                      <TableCell>
                        <Badge variant="default" size="sm">
                          {opp.stage?.name || 'Stage'}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-xs text-slate-200 font-bold font-mono">
                        ${opp.amount.toLocaleString()}
                      </TableCell>
                      <TableCell className="text-xs text-cyan-400 font-mono">
                        {opp.win_probability}%
                      </TableCell>
                      <TableCell>{getStatusBadge(opp.status)}</TableCell>
                    </TableRow>
                  ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {/* Create Opportunity Modal */}
      <CreateOpportunityModal
        isOpen={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        onSuccess={() => refetchKanban()}
        defaultPipelineId={activePipelineId}
      />
    </div>
  );
};
