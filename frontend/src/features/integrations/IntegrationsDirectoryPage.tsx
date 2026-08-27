import React, { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { integrationService } from '../../services/integrationService';
import {
  IntegrationDirectoryItem,
  IntegrationConnectPayload,
} from '../../types/integrations';
import {
  Layers,
  CheckCircle2,
  RefreshCw,
  Zap,
  MessageSquare,
  CreditCard,
  Mail,
  FileText,
  Bug,
  Globe,
  ShieldCheck,
  Power,
  X,
  Cloud,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Spinner } from '../../components/ui/Spinner';

const CATEGORIES = [
  'ALL',
  'Communication',
  'CRM & Pipeline',
  'Marketing Automation',
  'Finance & Billing',
  'Customer Support',
  'Workflow Automation',
];

const PROVIDER_ICONS: Record<string, React.ElementType> = {
  MessageSquare,
  Cloud,
  Layers,
  CreditCard,
  Bug,
  Mail,
  Zap,
  FileText,
  Globe,
};

export const IntegrationsDirectoryPage: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [activeItem, setActiveItem] = useState<IntegrationDirectoryItem | null>(null);
  const [isConnectModalOpen, setIsConnectModalOpen] = useState(false);

  // Form states
  const [apiKey, setApiKey] = useState('');
  const [instanceUrl, setInstanceUrl] = useState('');
  const [syncDirection, setSyncDirection] = useState<'INBOUND' | 'OUTBOUND' | 'BIDIRECTIONAL'>('BIDIRECTIONAL');

  const { data: directory, isLoading, refetch } = useQuery({
    queryKey: ['integrations-directory'],
    queryFn: () => integrationService.getDirectory(),
  });

  const connectMutation = useMutation({
    mutationFn: (payload: IntegrationConnectPayload) => integrationService.connect(payload),
    onSuccess: () => {
      setIsConnectModalOpen(false);
      resetForm();
      refetch();
    },
  });

  const disconnectMutation = useMutation({
    mutationFn: (configId: string) => integrationService.disconnect(configId),
    onSuccess: () => {
      refetch();
    },
  });

  const syncMutation = useMutation({
    mutationFn: (configId: string) => integrationService.triggerSync(configId),
    onSuccess: () => {
      refetch();
    },
  });

  const resetForm = () => {
    setApiKey('');
    setInstanceUrl('');
    setSyncDirection('BIDIRECTIONAL');
  };

  const handleOpenConnect = (item: IntegrationDirectoryItem) => {
    setActiveItem(item);
    setIsConnectModalOpen(true);
  };

  const handleConnectSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeItem) return;

    connectMutation.mutate({
      provider: activeItem.provider,
      name: activeItem.name,
      api_key: apiKey || undefined,
      access_token: apiKey || undefined,
      instance_url: instanceUrl || undefined,
      sync_direction: syncDirection,
    });
  };

  const items = (directory || []).filter(
    (item) => selectedCategory === 'ALL' || item.category === selectedCategory
  );

  const connectedCount = (directory || []).filter((i) => i.is_connected).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
            <Layers className="w-7 h-7 text-brand-400" />
            Enterprise App Directory & Integration Mesh
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Connect NexusCRM with enterprise ecosystems for real-time bi-directional sync and automated webhooks
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 flex items-center gap-2 text-xs text-slate-300">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>
              <strong className="text-white">{connectedCount}</strong> Active Connectors
            </span>
          </div>
          <Button variant="secondary" size="sm" onClick={() => refetch()} className="flex items-center gap-1.5">
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Refresh</span>
          </Button>
        </div>
      </div>

      {/* Category Pills */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-800 pb-2">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition ${
              selectedCategory === cat
                ? 'bg-brand-600 text-white shadow-md shadow-brand-500/20'
                : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Integration Grid */}
      {isLoading ? (
        <div className="py-24 flex justify-center">
          <Spinner size="lg" className="text-brand-400" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {items.map((item) => {
            const Icon = PROVIDER_ICONS[item.icon_name] || Layers;
            return (
              <Card
                key={item.provider}
                className={`glass-card transition duration-200 hover:border-slate-700 flex flex-col justify-between ${
                  item.is_connected ? 'border-brand-500/40 bg-brand-950/10' : ''
                }`}
              >
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center border ${
                          item.is_connected
                            ? 'bg-brand-500/20 border-brand-500/30 text-brand-300'
                            : 'bg-slate-900 border-slate-800 text-slate-400'
                        }`}
                      >
                        <Icon className="w-5 h-5" />
                      </div>
                      <div>
                        <CardTitle className="text-sm">{item.name}</CardTitle>
                        <CardDescription className="text-[11px]">{item.category}</CardDescription>
                      </div>
                    </div>

                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        item.is_connected
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                          : 'bg-slate-800/60 text-slate-400 border border-slate-700/50'
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          item.is_connected ? 'bg-emerald-400 animate-pulse' : 'bg-slate-500'
                        }`}
                      />
                      {item.is_connected ? 'CONNECTED' : 'AVAILABLE'}
                    </span>
                  </div>
                </CardHeader>

                <CardContent className="space-y-4 text-xs">
                  <p className="text-slate-400 text-xs leading-relaxed min-h-[36px]">{item.description}</p>

                  <div className="space-y-1.5 pt-1">
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                      Capabilities & Features
                    </span>
                    <ul className="space-y-1 text-[11px] text-slate-300">
                      {item.features.slice(0, 3).map((f, i) => (
                        <li key={i} className="flex items-center gap-1.5">
                          <CheckCircle2 className="w-3 h-3 text-brand-400 shrink-0" />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-3 border-t border-slate-800 flex items-center justify-between gap-2">
                    {item.is_connected ? (
                      <>
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => item.config_id && syncMutation.mutate(item.config_id)}
                          disabled={syncMutation.isPending}
                          className="flex items-center gap-1 text-[11px]"
                        >
                          <RefreshCw className={`w-3 h-3 ${syncMutation.isPending ? 'animate-spin' : ''}`} />
                          <span>Sync Now</span>
                        </Button>

                        <Button
                          variant="danger"
                          size="sm"
                          onClick={() => item.config_id && disconnectMutation.mutate(item.config_id)}
                          className="flex items-center gap-1 text-[11px]"
                        >
                          <Power className="w-3 h-3" />
                          <span>Disconnect</span>
                        </Button>
                      </>
                    ) : (
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => handleOpenConnect(item)}
                        className="w-full flex items-center justify-center gap-1.5 text-xs"
                      >
                        <Zap className="w-3.5 h-3.5" />
                        <span>Connect {item.name.split(' ')[0]}</span>
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Connect Integration Modal */}
      {isConnectModalOpen && activeItem && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-brand-400" />
                <h3 className="text-sm font-bold text-white">Connect {activeItem.name}</h3>
              </div>
              <button
                onClick={() => setIsConnectModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleConnectSubmit} className="p-5 space-y-4 text-xs">
              <div className="p-3 rounded-xl bg-brand-500/10 border border-brand-500/20 text-brand-200 space-y-1">
                <div className="flex items-center gap-1.5 font-bold">
                  <ShieldCheck className="w-3.5 h-3.5 text-brand-400" />
                  <span>Enterprise Security & Token Encryption</span>
                </div>
                <p className="text-[11px] text-slate-300">
                  All API keys and secrets are encrypted with AES-256 before database persistence.
                </p>
              </div>

              <div>
                <label className="block text-slate-400 mb-1 font-medium">
                  {activeItem.provider === 'SLACK'
                    ? 'Slack Incoming Webhook URL *'
                    : 'API Token / OAuth Access Token *'}
                </label>
                <input
                  type="password"
                  required
                  placeholder="e.g. sk_live_... or https://hooks.slack.com/services/..."
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-brand-500"
                />
              </div>

              {['SALESFORCE', 'JIRA'].includes(activeItem.provider) && (
                <div>
                  <label className="block text-slate-400 mb-1 font-medium">Instance / Custom Domain URL</label>
                  <input
                    type="url"
                    placeholder="https://yourcompany.my.salesforce.com"
                    value={instanceUrl}
                    onChange={(e) => setInstanceUrl(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-brand-500"
                  />
                </div>
              )}

              <div>
                <label className="block text-slate-400 mb-1 font-medium">Sync Direction Pipeline</label>
                <select
                  value={syncDirection}
                  onChange={(e) => setSyncDirection(e.target.value as any)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-brand-500"
                >
                  <option value="BIDIRECTIONAL">Bi-directional (Full 2-Way Sync)</option>
                  <option value="INBOUND">Inbound Only (Pull remote updates to NexusCRM)</option>
                  <option value="OUTBOUND">Outbound Only (Push NexusCRM updates to remote)</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
                <Button variant="secondary" size="sm" type="button" onClick={() => setIsConnectModalOpen(false)}>
                  Cancel
                </Button>
                <Button variant="primary" size="sm" type="submit" disabled={connectMutation.isPending || !apiKey}>
                  {connectMutation.isPending ? <Spinner size="sm" /> : <Zap className="w-3.5 h-3.5 mr-1" />}
                  <span>Authorize & Test Handshake</span>
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
