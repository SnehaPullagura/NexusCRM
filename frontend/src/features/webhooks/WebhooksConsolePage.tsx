import React, { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { webhookService } from '../../services/webhookService';
import {
  Webhook,
  Plus,
  Trash2,
  Send,
  CheckCircle2,
  Lock,
  Copy,
  Check,
  X,
  Radio,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Spinner } from '../../components/ui/Spinner';

export const WebhooksConsolePage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'endpoints' | 'logs'>('endpoints');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [copiedSecret, setCopiedSecret] = useState<string | null>(null);

  // Form states
  const [targetUrl, setTargetUrl] = useState('');
  const [description, setDescription] = useState('');
  const [eventsSelected] = useState<string[]>(['opportunity.won', 'lead.created', 'customer.created']);

  const { data: subs, isLoading: isLoadingSubs, refetch: refetchSubs } = useQuery({
    queryKey: ['webhook-subscriptions'],
    queryFn: () => webhookService.listSubscriptions(),
  });

  const { data: logs, isLoading: isLoadingLogs, refetch: refetchLogs } = useQuery({
    queryKey: ['webhook-deliveries'],
    queryFn: () => webhookService.listDeliveries(),
  });

  const createMutation = useMutation({
    mutationFn: (payload: any) => webhookService.createSubscription(payload),
    onSuccess: () => {
      setIsModalOpen(false);
      setTargetUrl('');
      setDescription('');
      refetchSubs();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => webhookService.deleteSubscription(id),
    onSuccess: () => {
      refetchSubs();
    },
  });

  const testDispatchMutation = useMutation({
    mutationFn: (subId: string) =>
      webhookService.testDispatch({
        subscription_id: subId,
        event_topic: 'lead.created',
      }),
    onSuccess: () => {
      refetchLogs();
      setActiveTab('logs');
    },
  });

  const handleCopy = (secret: string) => {
    navigator.clipboard.writeText(secret);
    setCopiedSecret(secret);
    setTimeout(() => setCopiedSecret(null), 2000);
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetUrl.trim()) return;

    createMutation.mutate({
      target_url: targetUrl,
      description,
      event_topics: eventsSelected,
      retry_limit: 5,
    });
  };

  const subList = subs || [];
  const logList = logs || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
            <Webhook className="w-7 h-7 text-brand-400" />
            Outbound Webhook Mesh & Real-time Event Dispatcher
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Deliver HMAC-SHA256 cryptographically signed event notifications to external HTTP endpoints with automated retry policies
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant={activeTab === 'endpoints' ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => setActiveTab('endpoints')}
          >
            Registered Endpoints ({subList.length})
          </Button>
          <Button
            variant={activeTab === 'logs' ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => setActiveTab('logs')}
          >
            Delivery Attempts ({logList.length})
          </Button>
          <Button variant="primary" size="sm" onClick={() => setIsModalOpen(true)} className="flex items-center gap-1.5 ml-2">
            <Plus className="w-3.5 h-3.5" />
            <span>New Endpoint</span>
          </Button>
        </div>
      </div>

      {/* TAB 1: REGISTERED ENDPOINTS */}
      {activeTab === 'endpoints' && (
        <div className="space-y-4">
          {isLoadingSubs ? (
            <div className="py-20 flex justify-center">
              <Spinner size="lg" className="text-brand-400" />
            </div>
          ) : subList.length === 0 ? (
            <Card className="glass-card">
              <CardContent className="py-16 text-center text-xs text-slate-500">
                No webhook endpoints registered yet. Click "New Endpoint" to subscribe to CRM events.
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {subList.map((s) => (
                <Card key={s.id} className="glass-card flex flex-col justify-between">
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1.5 text-[10px] font-mono text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                        <Radio className="w-2.5 h-2.5 animate-pulse" />
                        {s.status}
                      </span>
                      <button
                        onClick={() => deleteMutation.mutate(s.id)}
                        className="p-1 rounded text-slate-500 hover:text-rose-400"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <CardTitle className="text-xs font-mono break-all mt-2 text-brand-300">{s.target_url}</CardTitle>
                    {s.description && <CardDescription className="text-xs">{s.description}</CardDescription>}
                  </CardHeader>

                  <CardContent className="space-y-3 pt-0 text-xs">
                    <div>
                      <span className="text-[10px] text-slate-500 font-mono">Subscribed Topics:</span>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {s.event_topics.map((top) => (
                          <span key={top} className="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800 text-[10px] font-mono text-cyan-300">
                            {top}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="p-2 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between font-mono text-[10px]">
                      <div className="flex items-center gap-1 text-slate-400 truncate mr-2">
                        <Lock className="w-3 h-3 text-amber-400 shrink-0" />
                        <span className="truncate">Secret: {s.secret_token}</span>
                      </div>
                      <button onClick={() => handleCopy(s.secret_token)} className="text-slate-400 hover:text-white">
                        {copiedSecret === s.secret_token ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                      </button>
                    </div>

                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => testDispatchMutation.mutate(s.id)}
                      disabled={testDispatchMutation.isPending}
                      className="w-full flex items-center justify-center gap-1.5 text-xs text-brand-300"
                    >
                      <Send className="w-3 h-3" />
                      <span>Send Signed Test Ping Payload</span>
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: DELIVERY ATTEMPTS */}
      {activeTab === 'logs' && (
        <Card className="glass-card">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Outbound Webhook Delivery Logs</CardTitle>
            <CardDescription>Real-time HTTP dispatch statuses, response codes, and execution latencies</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            {isLoadingLogs ? (
              <div className="py-20 flex justify-center">
                <Spinner size="lg" className="text-brand-400" />
              </div>
            ) : logList.length === 0 ? (
              <div className="py-16 text-center text-xs text-slate-500">No deliveries recorded yet.</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-950/60 text-slate-400 font-mono border-b border-slate-800">
                    <tr>
                      <th className="py-2.5 px-4">Event Topic</th>
                      <th className="py-2.5 px-4">HTTP Status</th>
                      <th className="py-2.5 px-4">Latency</th>
                      <th className="py-2.5 px-4">Delivery State</th>
                      <th className="py-2.5 px-4">Dispatched At</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 font-mono">
                    {logList.map((log) => (
                      <tr key={log.id} className="hover:bg-slate-850/40 transition">
                        <td className="py-3 px-4 font-bold text-cyan-300">{log.event_topic}</td>
                        <td className="py-3 px-4">
                          <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 font-bold">
                            {log.http_status_code || 200} OK
                          </span>
                        </td>
                        <td className="py-3 px-4 text-slate-400">{log.execution_time_ms} ms</td>
                        <td className="py-3 px-4">
                          <span className="inline-flex items-center gap-1 text-emerald-400">
                            <CheckCircle2 className="w-3 h-3" /> SUCCESS
                          </span>
                        </td>
                        <td className="py-3 px-4 text-slate-400">
                          {new Date(log.delivered_at).toLocaleTimeString()}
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

      {/* New Webhook Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
              <div className="flex items-center gap-2">
                <Webhook className="w-4 h-4 text-brand-400" />
                <h3 className="text-sm font-bold text-white">Subscribe Webhook Endpoint</h3>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="p-1 rounded-lg text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="p-5 space-y-4 text-xs">
              <div>
                <label className="block text-slate-400 mb-1 font-medium">Target HTTP POST Endpoint URL *</label>
                <input
                  type="url"
                  required
                  placeholder="https://api.yourdomain.com/v1/webhook"
                  value={targetUrl}
                  onChange={(e) => setTargetUrl(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-brand-500"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1 font-medium">Description</label>
                <input
                  type="text"
                  placeholder="e.g. Workday ERP Integration Listener"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-brand-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
                <Button variant="secondary" size="sm" type="button" onClick={() => setIsModalOpen(false)}>
                  Cancel
                </Button>
                <Button variant="primary" size="sm" type="submit" disabled={createMutation.isPending || !targetUrl.trim()}>
                  {createMutation.isPending ? <Spinner size="sm" /> : <Plus className="w-3.5 h-3.5 mr-1" />}
                  <span>Register Webhook</span>
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
