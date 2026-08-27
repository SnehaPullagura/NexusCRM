import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { dataPipelineService } from '../../services/dataPipelineService';
import {
  WebhookDeliveryResponse,
  WebhookSubscriptionCreate,
} from '../../types/dataPipeline';
import {
  Webhook,
  Plus,
  Trash2,
  Send,
  CheckCircle2,
  Globe,
} from 'lucide-react';
import { Card, CardContent } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { Spinner } from '../../components/ui/Spinner';

const AVAILABLE_EVENTS = [
  { id: 'customer.created', label: 'Customer Created' },
  { id: 'lead.converted', label: 'Lead Converted' },
  { id: 'deal.won', label: 'Deal Won' },
  { id: 'quote.accepted', label: 'Quote Accepted' },
  { id: 'invoice.paid', label: 'Invoice Paid' },
];

export const WebhookManagerWidget: React.FC = () => {
  const queryClient = useQueryClient();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [testResult, setTestResult] = useState<WebhookDeliveryResponse | null>(null);

  // Form State
  const [name, setName] = useState('');
  const [targetUrl, setTargetUrl] = useState('');
  const [selectedEvents, setSelectedEvents] = useState<string[]>([
    'customer.created',
    'lead.converted',
    'deal.won',
  ]);

  // 1. Fetch Webhooks
  const { data: webhooks = [], isLoading } = useQuery({
    queryKey: ['webhooks-list'],
    queryFn: () => dataPipelineService.listWebhooks(),
  });

  // 2. Create Webhook Mutation
  const createMutation = useMutation({
    mutationFn: (payload: WebhookSubscriptionCreate) => dataPipelineService.createWebhook(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['webhooks-list'] });
      setIsCreateOpen(false);
      setName('');
      setTargetUrl('');
    },
  });

  // 3. Delete Webhook Mutation
  const deleteMutation = useMutation({
    mutationFn: (id: string) => dataPipelineService.deleteWebhook(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['webhooks-list'] });
    },
  });

  // 4. Test Webhook Mutation
  const testMutation = useMutation({
    mutationFn: (id: string) => dataPipelineService.testWebhook(id),
    onSuccess: (deliveries) => {
      if (deliveries.length > 0) {
        setTestResult(deliveries[0]);
      }
    },
  });

  const toggleEvent = (eventKey: string) => {
    setSelectedEvents((prev) =>
      prev.includes(eventKey) ? prev.filter((e) => e !== eventKey) : [...prev, eventKey]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createMutation.mutate({
      name,
      target_url: targetUrl,
      events: selectedEvents,
      is_active: true,
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Webhook className="w-5 h-5 text-brand-400" />
            Outbound Webhook Endpoints
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Deliver real-time JSON payloads with HMAC SHA-256 signature verification to third-party endpoints
          </p>
        </div>
        <Button
          variant="primary"
          size="sm"
          leftIcon={<Plus className="w-4 h-4" />}
          onClick={() => setIsCreateOpen(true)}
        >
          Register Webhook
        </Button>
      </div>

      {/* Webhooks List */}
      <Card className="glass-card">
        <CardContent className="p-0">
          {isLoading ? (
            <div className="py-16 flex justify-center">
              <Spinner size="md" className="text-brand-400" />
            </div>
          ) : webhooks.length === 0 ? (
            <div className="text-center py-16 text-xs text-slate-500 space-y-2">
              <Globe className="w-8 h-8 mx-auto text-slate-600" />
              <p>No webhook subscriptions registered yet.</p>
              <p className="text-[10px] text-slate-600">
                Register an endpoint to stream live CRM events to Zapier, Make, Slack, or your custom API.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-800/80">
              {webhooks.map((sub) => (
                <div
                  key={sub.id}
                  className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-slate-900/40 transition"
                >
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-slate-100">{sub.name}</span>
                      <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 text-[10px] font-semibold border border-emerald-500/20">
                        Active
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-xs font-mono text-cyan-400 truncate max-w-lg">
                      <Globe className="w-3.5 h-3.5 shrink-0 text-slate-400" />
                      <span className="truncate">{sub.target_url}</span>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                      {sub.events.map((ev) => (
                        <span
                          key={ev}
                          className="px-2 py-0.5 rounded bg-slate-950 text-slate-300 text-[10px] font-mono border border-slate-800"
                        >
                          {ev}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <Button
                      variant="outline"
                      size="sm"
                      leftIcon={<Send className="w-3.5 h-3.5 text-brand-400" />}
                      onClick={() => testMutation.mutate(sub.id)}
                      disabled={testMutation.isPending}
                    >
                      Test Dispatch
                    </Button>
                    <button
                      onClick={() => deleteMutation.mutate(sub.id)}
                      className="p-2 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition"
                      title="Delete Webhook"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Test Dispatch Result Modal */}
      {testResult && (
        <Modal
          isOpen={true}
          onClose={() => setTestResult(null)}
          title="Webhook Test Dispatch Result"
          maxWidth="md"
        >
          <div className="space-y-4 text-xs font-mono">
            <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-between text-emerald-300">
              <span className="font-bold flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" /> HTTP 200 Success
              </span>
              <span>Attempt: {testResult.attempt_count}</span>
            </div>

            <div className="space-y-1">
              <span className="text-slate-400 block text-[10px] uppercase">HMAC Signature Header</span>
              <p className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 text-brand-300 text-[11px] break-all">
                {testResult.payload.signature_header}
              </p>
            </div>

            <div className="space-y-1">
              <span className="text-slate-400 block text-[10px] uppercase">Payload Body</span>
              <pre className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-300 text-[11px] overflow-x-auto max-h-36">
                {JSON.stringify(testResult.payload.data, null, 2)}
              </pre>
            </div>
          </div>
        </Modal>
      )}

      {/* Register Webhook Modal */}
      <Modal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        title="Register Outbound Webhook"
        maxWidth="md"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">
              Webhook Name *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Zapier Billing Integration"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-brand-500"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">
              Target Destination URL *
            </label>
            <input
              type="url"
              required
              placeholder="https://api.yourdomain.com/webhooks/crm"
              value={targetUrl}
              onChange={(e) => setTargetUrl(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-brand-500 font-mono"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-2">
              Subscribed Event Topics *
            </label>
            <div className="grid grid-cols-2 gap-2">
              {AVAILABLE_EVENTS.map((ev) => (
                <label
                  key={ev.id}
                  className="flex items-center gap-2 p-2.5 rounded-lg bg-slate-950/60 border border-slate-800 cursor-pointer hover:bg-slate-900 transition"
                >
                  <input
                    type="checkbox"
                    checked={selectedEvents.includes(ev.id)}
                    onChange={() => toggleEvent(ev.id)}
                    className="rounded border-slate-700 text-brand-600 focus:ring-brand-500"
                  />
                  <span className="text-xs text-slate-200">{ev.label}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-4 border-t border-slate-800">
            <Button
              variant="outline"
              size="sm"
              type="button"
              onClick={() => setIsCreateOpen(false)}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              size="sm"
              type="submit"
              disabled={createMutation.isPending || !name || !targetUrl}
            >
              {createMutation.isPending ? 'Registering...' : 'Register Endpoint'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
