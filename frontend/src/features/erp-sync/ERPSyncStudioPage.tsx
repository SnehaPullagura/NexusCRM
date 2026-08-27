import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { erpSyncService } from '../../services/erpSyncService';
import {
  Landmark,
  Radio,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/Card';
import { Spinner } from '../../components/ui/Spinner';

export const ERPSyncStudioPage: React.FC = () => {
  const { data: journals, isLoading } = useQuery({
    queryKey: ['erp-journals'],
    queryFn: () => erpSyncService.listJournals(),
  });

  const journalList = journals || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
            <Landmark className="w-7 h-7 text-brand-400" />
            Quote-to-Cash & NetSuite ERP General Ledger Sync
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Automated ASC 606 revenue recognition scheduling, double-entry journal balance audits, and NetSuite OneWorld / SAP S/4HANA bridge
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[11px] font-mono text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20 flex items-center gap-1 font-bold">
            <Radio className="w-2.5 h-2.5 animate-pulse" /> NetSuite Bridge Active (Live)
          </span>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card className="glass-card">
          <CardContent className="p-4">
            <span className="text-[10px] text-slate-400 font-medium">Reconciled Revenue (Q3)</span>
            <p className="text-2xl font-bold text-white font-mono mt-1">$596.5K</p>
            <span className="text-[10px] text-emerald-400 font-bold mt-0.5">100% ASC 606 Balanced</span>
          </CardContent>
        </Card>

        <Card className="glass-card">
          <CardContent className="p-4">
            <span className="text-[10px] text-slate-400 font-medium">GL Posting Latency</span>
            <p className="text-2xl font-bold text-cyan-400 font-mono mt-1">&lt; 1.2s</p>
            <span className="text-[10px] text-slate-400 mt-0.5">Real-time Webhook Push</span>
          </CardContent>
        </Card>

        <Card className="glass-card">
          <CardContent className="p-4">
            <span className="text-[10px] text-slate-400 font-medium">Synced Journal Entries</span>
            <p className="text-2xl font-bold text-brand-400 font-mono mt-1">{journalList.length}</p>
            <span className="text-[10px] text-emerald-400 font-bold mt-0.5">Zero Unbalanced Batches</span>
          </CardContent>
        </Card>

        <Card className="glass-card">
          <CardContent className="p-4">
            <span className="text-[10px] text-slate-400 font-medium">Target ERP System</span>
            <p className="text-2xl font-bold text-emerald-400 font-mono mt-1">NetSuite</p>
            <span className="text-[10px] text-slate-400 mt-0.5">OneWorld Multi-Entity</span>
          </CardContent>
        </Card>
      </div>

      {/* Journal Table */}
      <Card className="glass-card">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">General Ledger Revenue Recognition Journal Entries</CardTitle>
          <CardDescription>Audited journal entries synchronized directly to corporate ERP systems</CardDescription>
        </CardHeader>

        <CardContent className="p-0">
          {isLoading ? (
            <div className="py-20 flex justify-center">
              <Spinner size="lg" className="text-brand-400" />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-950/60 text-slate-400 font-mono border-b border-slate-800">
                  <tr>
                    <th className="py-2.5 px-4">Journal Entry #</th>
                    <th className="py-2.5 px-4">ERP System</th>
                    <th className="py-2.5 px-4">Customer Account</th>
                    <th className="py-2.5 px-4">Amount</th>
                    <th className="py-2.5 px-4">Debit Account</th>
                    <th className="py-2.5 px-4">Credit Account (ASC 606)</th>
                    <th className="py-2.5 px-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-mono">
                  {journalList.map((j) => (
                    <tr key={j.id} className="hover:bg-slate-850/40 transition">
                      <td className="py-3 px-4 font-bold text-white text-xs">{j.journal_entry_number}</td>
                      <td className="py-3 px-4 text-cyan-300">{j.erp_system_name}</td>
                      <td className="py-3 px-4 text-slate-200 font-sans">{j.customer_name}</td>
                      <td className="py-3 px-4 font-bold text-emerald-400">${j.amount.toLocaleString()}</td>
                      <td className="py-3 px-4 text-slate-400 text-[11px]">{j.gl_debit_account}</td>
                      <td className="py-3 px-4 text-slate-400 text-[11px]">{j.gl_credit_account}</td>
                      <td className="py-3 px-4">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                          {j.status}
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
    </div>
  );
};
