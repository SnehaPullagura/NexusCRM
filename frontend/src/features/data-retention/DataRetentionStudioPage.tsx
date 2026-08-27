import React, { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { dataRetentionService } from '../../services/dataRetentionService';
import {
  Archive,
  Plus,
  Play,
  CheckCircle2,
  X,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Spinner } from '../../components/ui/Spinner';

export const DataRetentionStudioPage: React.FC = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [archiveSuccess, setArchiveSuccess] = useState<string | null>(null);

  // Form states
  const [targetEntity, setTargetEntity] = useState<'AUDIT_LOGS' | 'TELEPHONY_RECORDINGS' | 'CLOSED_OPPORTUNITIES' | 'COMMUNICATION_EMAILS'>('AUDIT_LOGS');
  const [days, setDays] = useState('365');
  const [standard, setStandard] = useState('SOC 2 / GDPR');

  const { data: policies, isLoading, refetch } = useQuery({
    queryKey: ['retention-policies'],
    queryFn: () => dataRetentionService.listPolicies(),
  });

  const createMutation = useMutation({
    mutationFn: (payload: any) => dataRetentionService.createPolicy(payload),
    onSuccess: () => {
      setIsModalOpen(false);
      refetch();
    },
  });

  const archiveMutation = useMutation({
    mutationFn: (id: string) => dataRetentionService.triggerArchive(id),
    onSuccess: (res) => {
      setArchiveSuccess(`Archived ${res.records_archived} records, freeing ${res.storage_freed_mb} MB to AWS Glacier!`);
      setTimeout(() => setArchiveSuccess(null), 4000);
      refetch();
    },
  });

  const polList = policies || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
            <Archive className="w-7 h-7 text-brand-400" />
            Automated Data Retention & Cold Storage Archiving
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Automated lifecycle data tiering, compliance pruning schedules (SEC 17a-4, GDPR Right-to-be-Forgotten), and AWS Glacier offload
          </p>
        </div>

        <div className="flex items-center gap-2">
          {archiveSuccess && (
            <span className="text-xs text-emerald-400 font-mono flex items-center gap-1 font-bold">
              <CheckCircle2 className="w-3.5 h-3.5" /> {archiveSuccess}
            </span>
          )}
          <Button variant="primary" size="sm" onClick={() => setIsModalOpen(true)} className="flex items-center gap-1.5">
            <Plus className="w-3.5 h-3.5" />
            <span>Add Retention Schedule</span>
          </Button>
        </div>
      </div>

      {/* Grid of Policies */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {isLoading ? (
          <div className="col-span-3 py-20 flex justify-center">
            <Spinner size="lg" className="text-brand-400" />
          </div>
        ) : (
          polList.map((pol) => (
            <Card key={pol.id} className="glass-card flex flex-col justify-between">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold font-mono bg-brand-500/10 text-brand-400 border border-brand-500/20">
                    {pol.compliance_standard}
                  </span>
                  <span className="text-[10px] text-emerald-400 font-mono font-bold flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" /> ACTIVE
                  </span>
                </div>
                <CardTitle className="text-sm mt-2">{pol.target_entity.replace('_', ' ')}</CardTitle>
                <CardDescription className="text-xs">
                  Retain for {pol.retention_days} days before migrating to AWS Glacier / GCP Coldline
                </CardDescription>
              </CardHeader>

              <CardContent className="pt-0 space-y-3 text-xs">
                <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 flex items-center justify-between font-mono text-[11px]">
                  <span className="text-slate-500">Tiering Target:</span>
                  <span className="text-cyan-300 font-bold">AWS Glacier Deep Archive</span>
                </div>

                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => archiveMutation.mutate(pol.id)}
                  disabled={archiveMutation.isPending}
                  className="w-full flex items-center justify-center gap-1 text-xs text-brand-300"
                >
                  {archiveMutation.isPending ? <Spinner size="sm" /> : <Play className="w-3 h-3" />}
                  <span>Trigger Immediate Offload</span>
                </Button>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Add Policy Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
              <div className="flex items-center gap-2">
                <Archive className="w-4 h-4 text-brand-400" />
                <h3 className="text-sm font-bold text-white">Create Data Retention Policy</h3>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="p-1 rounded-lg text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                createMutation.mutate({
                  target_entity: targetEntity,
                  retention_days: parseInt(days) || 365,
                  compliance_standard: standard,
                  archive_to_cold_storage: true,
                });
              }}
              className="p-5 space-y-4 text-xs"
            >
              <div>
                <label className="block text-slate-400 mb-1 font-medium">Target Data Entity</label>
                <select
                  value={targetEntity}
                  onChange={(e) => setTargetEntity(e.target.value as any)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-brand-500"
                >
                  <option value="AUDIT_LOGS">Audit Logs & Access History</option>
                  <option value="TELEPHONY_RECORDINGS">Telephony Voice Calls & Transcripts</option>
                  <option value="COMMUNICATION_EMAILS">Customer Communication Emails</option>
                  <option value="CLOSED_OPPORTUNITIES">Historical Closed Opportunities</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-400 mb-1 font-medium">Retention Window (Days)</label>
                <input
                  type="number"
                  required
                  value={days}
                  onChange={(e) => setDays(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-brand-500"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1 font-medium">Regulatory Framework</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. SEC 17a-4 / GDPR / FINRA"
                  value={standard}
                  onChange={(e) => setStandard(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-brand-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
                <Button variant="secondary" size="sm" type="button" onClick={() => setIsModalOpen(false)}>
                  Cancel
                </Button>
                <Button variant="primary" size="sm" type="submit" disabled={createMutation.isPending}>
                  {createMutation.isPending ? <Spinner size="sm" /> : <Plus className="w-3.5 h-3.5 mr-1" />}
                  <span>Save Policy</span>
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
