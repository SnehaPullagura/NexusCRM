import React, { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { workflowService } from '../../services/workflowService';
import {
  WorkflowDefinitionCreate,
  WorkflowTriggerType,
} from '../../types/workflows';
import {
  GitBranch,
  Play,
  Plus,
  Trash2,
  CheckCircle2,
  Sparkles,
  Zap,
  Layers,
  X,
  Activity,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Spinner } from '../../components/ui/Spinner';

export const WorkflowAutomationPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'workflows' | 'templates' | 'logs'>('workflows');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  // New Workflow Form
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [triggerType, setTriggerType] = useState<WorkflowTriggerType>('ENTITY_CREATED');
  const [targetEntity, setTargetEntity] = useState('LEAD');
  const [actionType, setActionType] = useState('SLACK_ALERT');

  const { data: workflows, isLoading: isLoadingWfs, refetch: refetchWfs } = useQuery({
    queryKey: ['workflows-list'],
    queryFn: () => workflowService.listWorkflows(),
  });

  const { data: templates } = useQuery({
    queryKey: ['workflow-templates'],
    queryFn: () => workflowService.getTemplates(),
  });

  const { data: logs, isLoading: isLoadingLogs } = useQuery({
    queryKey: ['workflow-logs'],
    queryFn: () => workflowService.listExecutions(),
  });

  const createMutation = useMutation({
    mutationFn: (payload: WorkflowDefinitionCreate) => workflowService.createWorkflow(payload),
    onSuccess: () => {
      setIsCreateModalOpen(false);
      resetForm();
      refetchWfs();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => workflowService.deleteWorkflow(id),
    onSuccess: () => {
      refetchWfs();
    },
  });

  const executeMutation = useMutation({
    mutationFn: (id: string) =>
      workflowService.executeWorkflow(id, 'MANUAL_TRIGGER', { entity_type: 'LEAD', amount: 50000 }),
    onSuccess: () => {
      refetchWfs();
    },
  });

  const resetForm = () => {
    setName('');
    setDescription('');
    setTriggerType('ENTITY_CREATED');
    setTargetEntity('LEAD');
    setActionType('SLACK_ALERT');
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    createMutation.mutate({
      name,
      description,
      trigger_type: triggerType,
      trigger_config: { entity_type: targetEntity },
      nodes: [
        {
          id: 'node_1',
          type: 'trigger',
          data: { node_type: 'TRIGGER', label: `When ${targetEntity} is Created`, config: { entity_type: targetEntity } },
        },
        {
          id: 'node_2',
          type: 'action',
          data: { node_type: 'ACTION', label: `Perform ${actionType}`, config: { action_type: actionType } },
        },
      ],
      edges: [{ id: 'e1-2', source: 'node_1', target: 'node_2' }],
      status: 'ACTIVE',
    });
  };

  const handleApplyTemplate = (tpl: any) => {
    createMutation.mutate({
      name: tpl.title,
      description: tpl.description,
      trigger_type: tpl.trigger_type,
      nodes: tpl.nodes,
      edges: tpl.edges,
      status: 'ACTIVE',
    });
  };

  const workflowList = workflows || [];
  const templateList = templates || [];
  const logList = logs || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
            <GitBranch className="w-7 h-7 text-brand-400" />
            Visual Workflow Orchestrator & Automation Engine
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Build event-driven business rules, automated sales playbooks, cross-system alerts, and webhook pipelines
          </p>
        </div>

        <Button
          variant="primary"
          size="sm"
          onClick={() => setIsCreateModalOpen(true)}
          className="flex items-center gap-2"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>New Workflow Rule</span>
        </Button>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-2">
        <button
          onClick={() => setActiveTab('workflows')}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition ${
            activeTab === 'workflows'
              ? 'bg-brand-600 text-white shadow-md shadow-brand-500/20'
              : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200'
          }`}
        >
          Active Rules ({workflowList.length})
        </button>

        <button
          onClick={() => setActiveTab('templates')}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition ${
            activeTab === 'templates'
              ? 'bg-brand-600 text-white shadow-md shadow-brand-500/20'
              : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200'
          }`}
        >
          Pre-Built Templates ({templateList.length})
        </button>

        <button
          onClick={() => setActiveTab('logs')}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition ${
            activeTab === 'logs'
              ? 'bg-brand-600 text-white shadow-md shadow-brand-500/20'
              : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200'
          }`}
        >
          Execution History ({logList.length})
        </button>
      </div>

      {/* TAB 1: WORKFLOWS LIST */}
      {activeTab === 'workflows' && (
        <Card className="glass-card">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Layers className="w-4 h-4 text-brand-400" />
              Automated Business Rules
            </CardTitle>
            <CardDescription>Visual workflows executing asynchronously on inbound CRM state events</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            {isLoadingWfs ? (
              <div className="py-20 flex justify-center">
                <Spinner size="lg" className="text-brand-400" />
              </div>
            ) : workflowList.length === 0 ? (
              <div className="py-16 text-center text-xs text-slate-500 space-y-2">
                <p>No active workflows configured.</p>
                <Button variant="secondary" size="sm" onClick={() => setIsCreateModalOpen(true)}>
                  Create your first workflow
                </Button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-950/60 text-slate-400 font-mono border-b border-slate-800">
                    <tr>
                      <th className="py-3 px-4">Workflow Name</th>
                      <th className="py-3 px-4">Trigger Type</th>
                      <th className="py-3 px-4">DAG Nodes</th>
                      <th className="py-3 px-4">Executions</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {workflowList.map((wf) => (
                      <tr key={wf.id} className="hover:bg-slate-850/40 transition">
                        <td className="py-3 px-4">
                          <div className="font-bold text-white">{wf.name}</div>
                          {wf.description && <p className="text-[10px] text-slate-400 mt-0.5">{wf.description}</p>}
                        </td>
                        <td className="py-3 px-4">
                          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-slate-900 border border-slate-800 font-mono text-[10px] text-brand-300">
                            <Zap className="w-3 h-3 text-amber-400" />
                            {wf.trigger_type}
                          </span>
                        </td>
                        <td className="py-3 px-4 font-mono text-slate-400">{wf.nodes?.length || 2} Steps</td>
                        <td className="py-3 px-4 font-mono text-slate-300">{wf.execution_count} runs</td>
                        <td className="py-3 px-4">
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                            <CheckCircle2 className="w-2.5 h-2.5" />
                            {wf.status}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right space-x-2">
                          <button
                            onClick={() => executeMutation.mutate(wf.id)}
                            disabled={executeMutation.isPending}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-emerald-400 hover:bg-emerald-500/10 transition"
                            title="Test Run"
                          >
                            <Play className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => deleteMutation.mutate(wf.id)}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition"
                            title="Delete"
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
      )}

      {/* TAB 2: TEMPLATES GALLERY */}
      {activeTab === 'templates' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {templateList.map((tpl) => (
            <Card key={tpl.id} className="glass-card flex flex-col justify-between">
              <CardHeader className="pb-2">
                <div className="flex items-center gap-2 text-brand-400 mb-1">
                  <Sparkles className="w-4 h-4" />
                  <span className="text-[10px] font-mono uppercase font-bold tracking-wider">{tpl.category}</span>
                </div>
                <CardTitle className="text-sm">{tpl.title}</CardTitle>
                <CardDescription className="text-xs mt-1">{tpl.description}</CardDescription>
              </CardHeader>
              <CardContent className="pt-2">
                <div className="py-2 border-y border-slate-800 text-[11px] text-slate-400 flex items-center justify-between">
                  <span>Trigger: {tpl.trigger_type}</span>
                  <span>{tpl.nodes.length} Steps</span>
                </div>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => handleApplyTemplate(tpl)}
                  disabled={createMutation.isPending}
                  className="w-full mt-3 text-xs flex items-center justify-center gap-1.5"
                >
                  <Plus className="w-3 h-3" />
                  <span>Use This Template</span>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* TAB 3: EXECUTION LOGS */}
      {activeTab === 'logs' && (
        <Card className="glass-card">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Activity className="w-4 h-4 text-brand-400" />
              Workflow Execution Audit Trail
            </CardTitle>
            <CardDescription>Chronological ledger of automated triggers, node evaluations, and action dispatches</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            {isLoadingLogs ? (
              <div className="py-20 flex justify-center">
                <Spinner size="lg" className="text-brand-400" />
              </div>
            ) : logList.length === 0 ? (
              <div className="py-16 text-center text-xs text-slate-500">No execution logs recorded yet.</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-950/60 text-slate-400 font-mono border-b border-slate-800">
                    <tr>
                      <th className="py-3 px-4">Timestamp</th>
                      <th className="py-3 px-4">Event Trigger</th>
                      <th className="py-3 px-4">Steps Completed</th>
                      <th className="py-3 px-4">Duration</th>
                      <th className="py-3 px-4">Execution Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {logList.map((log) => (
                      <tr key={log.id} className="hover:bg-slate-850/40 transition">
                        <td className="py-3 px-4 font-mono text-slate-400">
                          {new Date(log.created_at).toLocaleTimeString()}
                        </td>
                        <td className="py-3 px-4 font-mono text-brand-300">{log.trigger_event}</td>
                        <td className="py-3 px-4 font-mono text-slate-300">
                          {log.steps_completed} / {log.total_steps} steps
                        </td>
                        <td className="py-3 px-4 font-mono text-amber-400">{log.duration_ms}ms</td>
                        <td className="py-3 px-4">
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                            {log.status}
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
      )}

      {/* New Workflow Modal */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
              <div className="flex items-center gap-2">
                <GitBranch className="w-4 h-4 text-brand-400" />
                <h3 className="text-sm font-bold text-white">Create Workflow Automation</h3>
              </div>
              <button
                onClick={() => setIsCreateModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="p-5 space-y-4 text-xs">
              <div>
                <label className="block text-slate-400 mb-1 font-medium">Workflow Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Inbound Enterprise Lead SLA Alert"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-brand-500"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1 font-medium">Description</label>
                <textarea
                  rows={2}
                  placeholder="Describe the trigger event and target actions..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-brand-500 resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-400 mb-1 font-medium">Trigger Event</label>
                  <select
                    value={triggerType}
                    onChange={(e) => setTriggerType(e.target.value as any)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-brand-500"
                  >
                    <option value="ENTITY_CREATED">Entity Created</option>
                    <option value="STAGE_CHANGED">Pipeline Stage Changed</option>
                    <option value="SLA_BREACH">SLA Breach Detected</option>
                    <option value="HEALTH_SCORE_DROPPED">Health Score Drop</option>
                    <option value="WEBHOOK_RECEIVED">Inbound Webhook</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-400 mb-1 font-medium">Target Entity</label>
                  <select
                    value={targetEntity}
                    onChange={(e) => setTargetEntity(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-brand-500"
                  >
                    <option value="LEAD">Lead</option>
                    <option value="OPPORTUNITY">Opportunity / Deal</option>
                    <option value="CUSTOMER">Customer Account</option>
                    <option value="INVOICE">Invoice</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-400 mb-1 font-medium">Automated Action Dispatch</label>
                <select
                  value={actionType}
                  onChange={(e) => setActionType(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-brand-500"
                >
                  <option value="SLACK_ALERT">Dispatch Slack Alert (#sales-war-room)</option>
                  <option value="CREATE_TASK">Generate High-Priority Task</option>
                  <option value="SEND_EMAIL">Send Templated Email</option>
                  <option value="WEBHOOK_DISPATCH">Fire Outbound Webhook</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
                <Button variant="secondary" size="sm" type="button" onClick={() => setIsCreateModalOpen(false)}>
                  Cancel
                </Button>
                <Button variant="primary" size="sm" type="submit" disabled={createMutation.isPending || !name.trim()}>
                  {createMutation.isPending ? <Spinner size="sm" /> : <Plus className="w-3.5 h-3.5 mr-1" />}
                  <span>Save Workflow</span>
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
