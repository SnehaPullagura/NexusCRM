import React, { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { auditService } from '../../services/auditService';
import { AuditLog } from '../../types/audit';
import {
  ShieldCheck,
  FileCode,
  Download,
  Trash2,
  Filter,
  Eye,
  X,
  AlertTriangle,
  Lock,
  RefreshCw,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Spinner } from '../../components/ui/Spinner';

export const AuditLogConsolePage: React.FC = () => {
  const [actionFilter, setActionFilter] = useState<string>('');
  const [entityFilter, setEntityFilter] = useState<string>('');
  const [selectedLog, setSelectedLog] = useState<AuditLog | null>(null);
  const [anonymizeModalOpen, setAnonymizeModalOpen] = useState(false);
  const [anonymizeCustomerId, setAnonymizeCustomerId] = useState('');
  const [anonymizeReason, setAnonymizeReason] = useState('GDPR Article 17 Right to Erasure');

  // 1. Fetch Audit Logs
  const { data: logData, isLoading: logsLoading, refetch: refetchLogs } = useQuery({
    queryKey: ['audit-logs', actionFilter, entityFilter],
    queryFn: () =>
      auditService.getLogs({
        action: actionFilter || undefined,
        entity_type: entityFilter || undefined,
        page_size: 50,
      }),
  });

  // 2. Fetch Security Summary
  const { data: securitySummary } = useQuery({
    queryKey: ['security-summary'],
    queryFn: () => auditService.getSecuritySummary(),
  });

  // 3. GDPR Anonymize Mutation
  const anonymizeMutation = useMutation({
    mutationFn: () =>
      auditService.anonymizeCustomer({
        customer_id: anonymizeCustomerId,
        reason: anonymizeReason,
      }),
    onSuccess: () => {
      setAnonymizeModalOpen(false);
      setAnonymizeCustomerId('');
      refetchLogs();
    },
  });

  const logs: AuditLog[] = logData?.data || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
            <ShieldCheck className="w-7 h-7 text-emerald-400" />
            Audit Logging, Change History & Security Console
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Immutable mutation ledger with JSON before/after diff tracking and GDPR Article 17 erasure engine
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setAnonymizeModalOpen(true)}
            className="flex items-center gap-2 border-rose-500/30 text-rose-300 hover:bg-rose-500/10"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>GDPR Data Erasure</span>
          </Button>

          <Button
            variant="primary"
            size="sm"
            onClick={() => window.open(auditService.exportAuditCsvUrl(), '_blank')}
            className="flex items-center gap-2"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Compliance CSV</span>
          </Button>
        </div>
      </div>

      {/* 4 Compliance KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="glass-card bg-gradient-to-br from-brand-950/20 via-slate-900 to-slate-900 border-brand-500/30">
          <CardContent className="p-4 space-y-1">
            <div className="flex items-center justify-between text-xs text-brand-300 font-medium">
              <span>30-Day Audit Mutations</span>
              <span className="px-1.5 py-0.5 rounded bg-brand-500/20 text-[10px] font-mono">Immutable</span>
            </div>
            <p className="text-2xl font-bold text-white tracking-tight">
              {securitySummary ? securitySummary.total_audit_events_30d.toLocaleString() : '—'}
            </p>
            <p className="text-[10px] text-slate-400 font-mono">All CRM Entity Changes</p>
          </CardContent>
        </Card>

        <Card className="glass-card bg-gradient-to-br from-emerald-950/20 via-slate-900 to-slate-900 border-emerald-500/30">
          <CardContent className="p-4 space-y-1">
            <div className="flex items-center justify-between text-xs text-emerald-300 font-medium">
              <span>SOC 2 Type II Readiness</span>
              <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-[10px] font-mono">Verified</span>
            </div>
            <p className="text-xl font-bold text-emerald-400 tracking-tight">
              {securitySummary?.soc2_compliance_status || 'AUDIT_READY'}
            </p>
            <p className="text-[10px] text-slate-400 font-mono">Continuous Diff Logging</p>
          </CardContent>
        </Card>

        <Card className="glass-card bg-gradient-to-br from-cyan-950/20 via-slate-900 to-slate-900 border-cyan-500/30">
          <CardContent className="p-4 space-y-1">
            <div className="flex items-center justify-between text-xs text-cyan-300 font-medium">
              <span>GDPR Article 17 Pipeline</span>
              <span className="px-1.5 py-0.5 rounded bg-cyan-500/20 text-[10px] font-mono">Right to Erasure</span>
            </div>
            <p className="text-xl font-bold text-cyan-400 tracking-tight">
              {securitySummary?.gdpr_article_17_pipeline || 'OPERATIONAL'}
            </p>
            <p className="text-[10px] text-slate-400 font-mono">Automated PII Redaction</p>
          </CardContent>
        </Card>

        <Card className="glass-card bg-gradient-to-br from-purple-950/20 via-slate-900 to-slate-900 border-purple-500/30">
          <CardContent className="p-4 space-y-1">
            <div className="flex items-center justify-between text-xs text-purple-300 font-medium">
              <span>Active Rate Limiter</span>
              <span className="px-1.5 py-0.5 rounded bg-purple-500/20 text-[10px] font-mono">Token Bucket</span>
            </div>
            <p className="text-xs font-bold text-purple-300 truncate tracking-tight pt-1">
              120 req/min / Tenant
            </p>
            <p className="text-[10px] text-slate-400 font-mono">60 req/min User Limit</p>
          </CardContent>
        </Card>
      </div>

      {/* Filter Toolbar */}
      <div className="flex flex-wrap items-center gap-3 p-3 bg-slate-900/80 border border-slate-800 rounded-xl">
        <div className="flex items-center gap-1.5 text-xs text-slate-400">
          <Filter className="w-3.5 h-3.5" />
          <span>Filters:</span>
        </div>

        <select
          value={actionFilter}
          onChange={(e) => setActionFilter(e.target.value)}
          className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-brand-500"
        >
          <option value="">All Actions</option>
          <option value="CREATE">CREATE</option>
          <option value="UPDATE">UPDATE</option>
          <option value="DELETE">DELETE</option>
          <option value="STATUS_CHANGE">STATUS_CHANGE</option>
          <option value="ANONYMIZE">ANONYMIZE</option>
          <option value="EXPORT">EXPORT</option>
        </select>

        <select
          value={entityFilter}
          onChange={(e) => setEntityFilter(e.target.value)}
          className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-brand-500"
        >
          <option value="">All Entity Types</option>
          <option value="CUSTOMER">Customer</option>
          <option value="OPPORTUNITY">Opportunity</option>
          <option value="LEAD">Lead</option>
          <option value="QUOTE">Quote</option>
          <option value="INVOICE">Invoice</option>
        </select>

        <Button
          variant="secondary"
          size="sm"
          onClick={() => refetchLogs()}
          className="ml-auto flex items-center gap-1 text-xs"
        >
          <RefreshCw className="w-3 h-3" />
          <span>Refresh</span>
        </Button>
      </div>

      {/* Audit Log Table */}
      <Card className="glass-card">
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <FileCode className="w-4 h-4 text-brand-400" />
            Audit Mutation Ledger Stream
          </CardTitle>
          <CardDescription>
            Chronological audit records with user attribution, IP origin, and JSON diffs
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          {logsLoading ? (
            <div className="py-20 flex justify-center">
              <Spinner size="lg" className="text-brand-400" />
            </div>
          ) : logs.length === 0 ? (
            <div className="py-16 text-center text-xs text-slate-500">
              No audit records match the selected filter criteria.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-950/60 text-slate-400 font-mono border-b border-slate-800">
                  <tr>
                    <th className="py-3 px-4">Timestamp (UTC)</th>
                    <th className="py-3 px-4">User</th>
                    <th className="py-3 px-4">Action</th>
                    <th className="py-3 px-4">Entity</th>
                    <th className="py-3 px-4">IP Address</th>
                    <th className="py-3 px-4 text-right">Field Diff</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {logs.map((log) => (
                    <tr key={log.id} className="hover:bg-slate-850/40 transition">
                      <td className="py-3 px-4 font-mono text-slate-400 whitespace-nowrap">
                        {new Date(log.created_at).toLocaleString()}
                      </td>
                      <td className="py-3 px-4 font-medium text-slate-200">{log.user_email}</td>
                      <td className="py-3 px-4">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                            log.action === 'CREATE'
                              ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                              : log.action === 'UPDATE'
                              ? 'bg-brand-500/20 text-brand-300 border-brand-500/30'
                              : log.action === 'DELETE'
                              ? 'bg-rose-500/20 text-rose-300 border-rose-500/30'
                              : log.action === 'ANONYMIZE'
                              ? 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                              : 'bg-slate-500/20 text-slate-300 border-slate-500/30'
                          }`}
                        >
                          {log.action}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span className="font-bold text-slate-300 mr-1.5">[{log.entity_type}]</span>
                        <span className="text-slate-400">{log.entity_name || log.entity_id.slice(0, 8)}</span>
                      </td>
                      <td className="py-3 px-4 font-mono text-slate-500">{log.ip_address || '—'}</td>
                      <td className="py-3 px-4 text-right">
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => setSelectedLog(log)}
                          className="h-7 px-2.5 text-[11px] flex items-center gap-1.5 ml-auto"
                        >
                          <Eye className="w-3 h-3" />
                          <span>View Diff</span>
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Field Diff Inspector Modal */}
      {selectedLog && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <FileCode className="w-4 h-4 text-brand-400" />
                  Mutation Field Diff: [{selectedLog.entity_type}] {selectedLog.entity_name || selectedLog.entity_id}
                </h3>
                <p className="text-[10px] text-slate-400 font-mono mt-0.5">
                  Action: {selectedLog.action} • By: {selectedLog.user_email} • {new Date(selectedLog.created_at).toLocaleString()}
                </p>
              </div>
              <button
                onClick={() => setSelectedLog(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 space-y-4 max-h-[480px] overflow-y-auto text-xs">
              {selectedLog.diff && Object.keys(selectedLog.diff).length > 0 ? (
                <div className="space-y-2 font-mono">
                  <div className="grid grid-cols-12 gap-2 text-[10px] uppercase font-bold text-slate-500 pb-1 border-b border-slate-800">
                    <span className="col-span-4">Field</span>
                    <span className="col-span-4 text-rose-400">Previous Value</span>
                    <span className="col-span-4 text-emerald-400">New Value</span>
                  </div>
                  {Object.entries(selectedLog.diff).map(([key, val]) => (
                    <div key={key} className="grid grid-cols-12 gap-2 py-2 border-b border-slate-800/40 items-start">
                      <span className="col-span-4 font-bold text-slate-300">{key}</span>
                      <span className="col-span-4 text-rose-300/80 bg-rose-950/20 p-1.5 rounded border border-rose-500/20 break-all">
                        {val.old === null || val.old === undefined ? '<empty>' : String(val.old)}
                      </span>
                      <span className="col-span-4 text-emerald-300 bg-emerald-950/20 p-1.5 rounded border border-emerald-500/20 break-all">
                        {val.new === null || val.new === undefined ? '<deleted>' : String(val.new)}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <pre className="p-3 bg-slate-950 rounded-xl text-slate-300 font-mono text-[11px]">
                  {JSON.stringify(selectedLog.after_state || selectedLog.before_state, null, 2)}
                </pre>
              )}
            </div>
          </div>
        </div>
      )}

      {/* GDPR Right to Erasure Modal */}
      {anonymizeModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden">
            <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-rose-950/20">
              <h3 className="text-sm font-bold text-rose-300 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-rose-400" />
                GDPR Article 17 Right-to-Erasure Pipeline
              </h3>
              <button
                onClick={() => setAnonymizeModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 space-y-4 text-xs">
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-slate-300 space-y-1.5">
                <p className="font-bold text-white flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-amber-400" /> Irreversible Redaction Warning
                </p>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Executing this pipeline permanently redacts customer names, emails, phone numbers, and associated contact records.
                  An immutable compliance audit log will be generated.
                </p>
              </div>

              <div>
                <label className="block text-slate-400 mb-1 font-medium">Customer ID (UUID)</label>
                <input
                  type="text"
                  placeholder="e.g. 0951ba97-029d-40a5-8254-f58c8c66e562"
                  value={anonymizeCustomerId}
                  onChange={(e) => setAnonymizeCustomerId(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-brand-500 font-mono"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1 font-medium">Erasure Reason / Ticket Reference</label>
                <input
                  type="text"
                  value={anonymizeReason}
                  onChange={(e) => setAnonymizeReason(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-brand-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <Button variant="secondary" size="sm" onClick={() => setAnonymizeModalOpen(false)}>
                  Cancel
                </Button>
                <Button
                  variant="danger"
                  size="sm"
                  disabled={!anonymizeCustomerId.trim() || anonymizeMutation.isPending}
                  onClick={() => anonymizeMutation.mutate()}
                >
                  {anonymizeMutation.isPending ? <Spinner size="sm" /> : <Trash2 className="w-3.5 h-3.5 mr-1" />}
                  <span>Execute Anonymization</span>
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
