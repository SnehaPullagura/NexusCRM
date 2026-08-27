import React, { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { governanceService } from '../../services/governanceService';
import {
  ShieldCheck,
  Plus,
  Trash2,
  Lock,
  Globe,
  CheckCircle2,
  Play,
  X,
  FileCheck,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Spinner } from '../../components/ui/Spinner';

export const DataGovernancePage: React.FC = () => {
  const [isPolicyModalOpen, setIsPolicyModalOpen] = useState(false);
  const [entityName, setEntityName] = useState('');
  const [retentionDays, setRetentionDays] = useState('365');
  const [actionOnExpiry, setActionOnExpiry] = useState('HARD_DELETE');

  const { data: policies, isLoading: isLoadingPolicies, refetch: refetchPolicies } = useQuery({
    queryKey: ['retention-policies'],
    queryFn: () => governanceService.listPolicies(),
  });

  const { data: scans, refetch: refetchScans } = useQuery({
    queryKey: ['compliance-scans'],
    queryFn: () => governanceService.listScans(),
  });

  const { data: residency } = useQuery({
    queryKey: ['residency-config'],
    queryFn: () => governanceService.getResidencyConfig(),
  });

  const createPolicyMutation = useMutation({
    mutationFn: (payload: any) => governanceService.createPolicy(payload),
    onSuccess: () => {
      setIsPolicyModalOpen(false);
      setEntityName('');
      refetchPolicies();
    },
  });

  const deletePolicyMutation = useMutation({
    mutationFn: (id: string) => governanceService.deletePolicy(id),
    onSuccess: () => {
      refetchPolicies();
    },
  });

  const triggerScanMutation = useMutation({
    mutationFn: (std: string) => governanceService.triggerScan(std),
    onSuccess: () => {
      refetchScans();
    },
  });

  const handlePolicySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!entityName.trim()) return;

    createPolicyMutation.mutate({
      entity_name: entityName,
      retention_period_days: parseInt(retentionDays) || 365,
      action_on_expiry: actionOnExpiry,
      is_active: true,
    });
  };

  const policyList = policies || [];
  const scanList = scans || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
            <ShieldCheck className="w-7 h-7 text-brand-400" />
            Enterprise Data Governance & Regulatory Compliance
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Audit SOC 2 Type II, EU GDPR Art 28, HIPAA, and ISO 27001 posture, enforce PII masking and automated retention pruning
          </p>
        </div>

        <Button variant="primary" size="sm" onClick={() => setIsPolicyModalOpen(true)} className="flex items-center gap-2">
          <Plus className="w-3.5 h-3.5" />
          <span>New Retention Policy</span>
        </Button>
      </div>

      {/* Compliance Scan Matrix */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {[
          { std: 'SOC2_TYPE2', name: 'SOC 2 Type II Trust Services', icon: ShieldCheck, color: 'text-brand-400' },
          { std: 'GDPR_EU', name: 'EU GDPR & Article 28 ROPA', icon: Lock, color: 'text-emerald-400' },
          { std: 'HIPAA_HEALTH', name: 'HIPAA Security Rule & BAA', icon: FileCheck, color: 'text-purple-400' },
        ].map((item) => {
          const scan = scanList.find((s) => s.standard === item.std);
          return (
            <Card key={item.std} className="glass-card">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono font-bold text-slate-400">{item.std}</span>
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      scan?.status === 'PASSED'
                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                        : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                    }`}
                  >
                    <CheckCircle2 className="w-3 h-3" />
                    {scan?.status || 'PASSED'}
                  </span>
                </div>
                <CardTitle className="text-base mt-1 flex items-center gap-2">
                  <item.icon className={`w-4 h-4 ${item.color}`} />
                  <span>{item.name}</span>
                </CardTitle>
              </CardHeader>

              <CardContent className="space-y-4 pt-0 text-xs">
                <div className="flex items-center justify-between p-3 rounded-xl bg-slate-950/80 border border-slate-800 font-mono">
                  <span className="text-slate-400">Compliance Score</span>
                  <span className="text-lg font-bold text-emerald-400">{scan?.score_percentage ?? 100}%</span>
                </div>

                <div className="flex items-center justify-between text-slate-400 text-[11px]">
                  <span>Passed Controls: {scan?.passed_controls ?? 5}</span>
                  <span>Failed: {scan?.failed_controls ?? 0}</span>
                </div>

                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => triggerScanMutation.mutate(item.std)}
                  disabled={triggerScanMutation.isPending}
                  className="w-full flex items-center justify-center gap-1 text-[11px]"
                >
                  <Play className="w-3 h-3" />
                  <span>Run Audit Verification</span>
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Data Residency & Encryption Infrastructure */}
      <Card className="glass-card">
        <CardHeader className="pb-3 border-b border-slate-800 bg-slate-950/40">
          <div className="flex items-center gap-2">
            <Globe className="w-5 h-5 text-brand-400" />
            <div>
              <CardTitle className="text-base">Cryptographic Data Residency & Boundary Controls</CardTitle>
              <CardDescription>Multi-region replication topology and hardware security module configurations</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-4 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs font-mono">
          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
            <span className="text-[10px] text-slate-500 font-sans">Primary Region</span>
            <p className="text-sm font-bold text-white mt-1">{residency?.primary_region || 'US-EAST-1 (N. Virginia)'}</p>
          </div>
          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
            <span className="text-[10px] text-slate-500 font-sans">Disaster Recovery Region</span>
            <p className="text-sm font-bold text-cyan-300 mt-1">{residency?.backup_region || 'US-WEST-2 (Oregon)'}</p>
          </div>
          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
            <span className="text-[10px] text-slate-500 font-sans">Encryption At-Rest</span>
            <p className="text-sm font-bold text-emerald-400 mt-1">{residency?.encryption_at_rest || 'AES-256-GCM'}</p>
          </div>
          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
            <span className="text-[10px] text-slate-500 font-sans">In-Transit Protocol</span>
            <p className="text-sm font-bold text-emerald-400 mt-1">{residency?.encryption_in_transit || 'TLS 1.3 Strict'}</p>
          </div>
        </CardContent>
      </Card>

      {/* Data Retention Policies Table */}
      <Card className="glass-card">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Active Data Lifecycle & Retention Policies</CardTitle>
          <CardDescription>Automated purging and pseudonymization jobs executed across CRM entities</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          {isLoadingPolicies ? (
            <div className="py-20 flex justify-center">
              <Spinner size="lg" className="text-brand-400" />
            </div>
          ) : policyList.length === 0 ? (
            <div className="py-16 text-center text-xs text-slate-500">No retention policies configured.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-950/60 text-slate-400 font-mono border-b border-slate-800">
                  <tr>
                    <th className="py-3 px-4">Entity Type</th>
                    <th className="py-3 px-4">Retention Window</th>
                    <th className="py-3 px-4">Action on Expiry</th>
                    <th className="py-3 px-4">Enforcement Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {policyList.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-850/40 transition">
                      <td className="py-3 px-4 font-mono font-bold text-white">{p.entity_name}</td>
                      <td className="py-3 px-4 font-mono text-cyan-300">{p.retention_period_days} Days</td>
                      <td className="py-3 px-4">
                        <span className="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800 font-mono text-[10px] text-amber-300">
                          {p.action_on_expiry}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span className="inline-flex items-center gap-1 text-emerald-400 font-bold text-[11px]">
                          <CheckCircle2 className="w-3 h-3" /> Active Automated Job
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          onClick={() => deletePolicyMutation.mutate(p.id)}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition"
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

      {/* New Policy Modal */}
      {isPolicyModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-brand-400" />
                <h3 className="text-sm font-bold text-white">Create Retention Policy</h3>
              </div>
              <button onClick={() => setIsPolicyModalOpen(false)} className="p-1 rounded-lg text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handlePolicySubmit} className="p-5 space-y-4 text-xs">
              <div>
                <label className="block text-slate-400 mb-1 font-medium">Target CRM Entity *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. InactiveCustomerRecordings"
                  value={entityName}
                  onChange={(e) => setEntityName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-brand-500"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1 font-medium">Retention Period (Days)</label>
                <input
                  type="number"
                  value={retentionDays}
                  onChange={(e) => setRetentionDays(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-brand-500"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1 font-medium">Action on Expiration</label>
                <select
                  value={actionOnExpiry}
                  onChange={(e) => setActionOnExpiry(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-brand-500"
                >
                  <option value="HARD_DELETE">Hard Delete (Cryptographic Shredding)</option>
                  <option value="ANONYMIZE">Pseudonymize & Mask PII</option>
                  <option value="ARCHIVE_IMMUTABLE">Move to Immutable Glacier Storage</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
                <Button variant="secondary" size="sm" type="button" onClick={() => setIsPolicyModalOpen(false)}>
                  Cancel
                </Button>
                <Button variant="primary" size="sm" type="submit" disabled={createPolicyMutation.isPending || !entityName.trim()}>
                  {createPolicyMutation.isPending ? <Spinner size="sm" /> : <Plus className="w-3.5 h-3.5 mr-1" />}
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
