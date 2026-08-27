import React, { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { sandboxService } from '../../services/sandboxService';
import {
  Box,
  Plus,
  Trash2,
  CheckCircle2,
  Sparkles,
  X,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Spinner } from '../../components/ui/Spinner';

export const SandboxManagerPage: React.FC = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [seedSuccessMsg, setSeedSuccessMsg] = useState<string | null>(null);

  // Form states
  const [boxName, setBoxName] = useState('');
  const [boxSlug, setBoxSlug] = useState('');
  const [boxType, setBoxType] = useState<'DEVELOPER' | 'STAGING' | 'FULL_COPY'>('DEVELOPER');
  const [boxDesc, setBoxDesc] = useState('');

  const { data: sandboxes, isLoading, refetch } = useQuery({
    queryKey: ['tenant-sandboxes'],
    queryFn: () => sandboxService.listSandboxes(),
  });

  const createMutation = useMutation({
    mutationFn: (payload: any) => sandboxService.createSandbox(payload),
    onSuccess: () => {
      setIsModalOpen(false);
      setBoxName('');
      setBoxSlug('');
      setBoxDesc('');
      refetch();
    },
  });

  const seedMutation = useMutation({
    mutationFn: (boxId: string) => sandboxService.seedSyntheticData(boxId),
    onSuccess: (res) => {
      setSeedSuccessMsg(`Successfully populated ${res.total_records} synthetic enterprise records!`);
      setTimeout(() => setSeedSuccessMsg(null), 4000);
      refetch();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => sandboxService.deleteSandbox(id),
    onSuccess: () => {
      refetch();
    },
  });

  const boxList = sandboxes || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
            <Box className="w-7 h-7 text-brand-400" />
            Tenant Sandboxes & Synthetic Data Engine
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Provision isolated staging clusters, test experimental CPQ rules, and generate enterprise synthetic test datasets
          </p>
        </div>

        <div className="flex items-center gap-2">
          {seedSuccessMsg && (
            <span className="text-xs text-emerald-400 font-mono flex items-center gap-1 font-bold">
              <CheckCircle2 className="w-3.5 h-3.5" /> {seedSuccessMsg}
            </span>
          )}
          <Button variant="primary" size="sm" onClick={() => setIsModalOpen(true)} className="flex items-center gap-1.5">
            <Plus className="w-3.5 h-3.5" />
            <span>Provision Sandbox</span>
          </Button>
        </div>
      </div>

      {/* Grid of Sandboxes */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {isLoading ? (
          <div className="col-span-2 py-20 flex justify-center">
            <Spinner size="lg" className="text-brand-400" />
          </div>
        ) : (
          boxList.map((box) => (
            <Card key={box.id} className="glass-card flex flex-col justify-between">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-brand-500/10 text-brand-400 border border-brand-500/20">
                    {box.sandbox_type}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] text-emerald-400 font-mono font-bold flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" /> {box.status}
                    </span>
                    <button
                      onClick={() => deleteMutation.mutate(box.id)}
                      className="p-1 rounded text-slate-500 hover:text-rose-400"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <CardTitle className="text-base mt-2">{box.name}</CardTitle>
                {box.description && <CardDescription className="text-xs">{box.description}</CardDescription>}
              </CardHeader>

              <CardContent className="space-y-4 pt-0 text-xs">
                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between font-mono">
                  <div>
                    <span className="text-[10px] text-slate-500">Subdomain Route</span>
                    <p className="text-xs text-cyan-300 font-bold">{box.subdomain_slug}.sandbox.nexuscrm.io</p>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500">Record Volume</span>
                    <p className="text-xs text-emerald-400 font-bold">{box.data_record_count} Records</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => seedMutation.mutate(box.id)}
                    disabled={seedMutation.isPending}
                    className="flex-1 flex items-center justify-center gap-1.5 text-xs text-brand-300"
                  >
                    {seedMutation.isPending ? <Spinner size="sm" /> : <Sparkles className="w-3.5 h-3.5" />}
                    <span>Seed Synthetic Records</span>
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Provision Sandbox Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
              <div className="flex items-center gap-2">
                <Box className="w-4 h-4 text-brand-400" />
                <h3 className="text-sm font-bold text-white">Provision Tenant Sandbox</h3>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="p-1 rounded-lg text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                createMutation.mutate({
                  name: boxName,
                  subdomain_slug: boxSlug,
                  sandbox_type: boxType,
                  description: boxDesc,
                });
              }}
              className="p-5 space-y-4 text-xs"
            >
              <div>
                <label className="block text-slate-400 mb-1 font-medium">Sandbox Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Q4 Release Staging Sandbox"
                  value={boxName}
                  onChange={(e) => setBoxName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-brand-500"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1 font-medium">Subdomain Slug *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. uat-release-q4"
                  value={boxSlug}
                  onChange={(e) => setBoxSlug(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-brand-500"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1 font-medium">Environment Tier</label>
                <select
                  value={boxType}
                  onChange={(e) => setBoxType(e.target.value as any)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-brand-500"
                >
                  <option value="DEVELOPER">Developer (Lightweight Sandbox)</option>
                  <option value="STAGING">Staging (Full Schema + Masked PII)</option>
                  <option value="FULL_COPY">Full-Copy (1:1 Production Snapshot)</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
                <Button variant="secondary" size="sm" type="button" onClick={() => setIsModalOpen(false)}>
                  Cancel
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  type="submit"
                  disabled={createMutation.isPending || !boxName.trim() || !boxSlug.trim()}
                >
                  {createMutation.isPending ? <Spinner size="sm" /> : <Plus className="w-3.5 h-3.5 mr-1" />}
                  <span>Provision Environment</span>
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
