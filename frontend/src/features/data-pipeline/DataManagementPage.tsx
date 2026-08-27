import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { dataPipelineService } from '../../services/dataPipelineService';
import { CsvImporterWidget } from './CsvImporterWidget';
import { WebhookManagerWidget } from './WebhookManagerWidget';
import {
  Database,
  Upload,
  Webhook,
  History,
  FileSpreadsheet,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/Card';
import { Spinner } from '../../components/ui/Spinner';

export const DataManagementPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'importer' | 'webhooks' | 'history'>('importer');

  // Fetch Import Jobs History
  const { data: jobs = [], isLoading: isJobsLoading } = useQuery({
    queryKey: ['import-jobs'],
    queryFn: () => dataPipelineService.listImportJobs(),
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="pb-2 border-b border-slate-800">
        <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
          <Database className="w-6 h-6 text-brand-400" />
          Data Pipeline & Integrations
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Bulk batch CSV data ingestion, dry-run validation, import audit logging, and outbound HMAC webhook dispatching
        </p>
      </div>

      {/* Tabs Navigation */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-2">
        <button
          onClick={() => setActiveTab('importer')}
          className={`px-4 py-2 rounded-lg text-xs font-semibold transition flex items-center gap-2 ${
            activeTab === 'importer'
              ? 'bg-brand-500/20 text-brand-300 border border-brand-500/30'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Upload className="w-4 h-4" />
          CSV Data Importer
        </button>

        <button
          onClick={() => setActiveTab('webhooks')}
          className={`px-4 py-2 rounded-lg text-xs font-semibold transition flex items-center gap-2 ${
            activeTab === 'webhooks'
              ? 'bg-brand-500/20 text-brand-300 border border-brand-500/30'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Webhook className="w-4 h-4" />
          Outbound Webhooks
        </button>

        <button
          onClick={() => setActiveTab('history')}
          className={`px-4 py-2 rounded-lg text-xs font-semibold transition flex items-center gap-2 ${
            activeTab === 'history'
              ? 'bg-brand-500/20 text-brand-300 border border-brand-500/30'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <History className="w-4 h-4" />
          Import Audit History ({jobs.length})
        </button>
      </div>

      {/* Tab 1: CSV Importer */}
      {activeTab === 'importer' && <CsvImporterWidget />}

      {/* Tab 2: Webhooks */}
      {activeTab === 'webhooks' && <WebhookManagerWidget />}

      {/* Tab 3: Import Audit History */}
      {activeTab === 'history' && (
        <Card className="glass-card">
          <CardHeader>
            <CardTitle className="text-base">Data Ingestion History</CardTitle>
            <CardDescription>
              Chronological ledger of batch CSV import jobs executed across this organization
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            {isJobsLoading ? (
              <div className="py-16 flex justify-center">
                <Spinner size="md" className="text-brand-400" />
              </div>
            ) : jobs.length === 0 ? (
              <div className="text-center py-16 text-xs text-slate-500 space-y-1">
                <History className="w-8 h-8 mx-auto text-slate-600 mb-1" />
                <p>No import jobs executed yet.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs font-mono">
                  <thead className="bg-slate-950/80 text-slate-400 uppercase text-[10px]">
                    <tr>
                      <th className="px-4 py-3 border-b border-slate-800">Job ID / File</th>
                      <th className="px-4 py-3 border-b border-slate-800">Entity</th>
                      <th className="px-4 py-3 border-b border-slate-800">Status</th>
                      <th className="px-4 py-3 border-b border-slate-800 text-right">Imported / Total</th>
                      <th className="px-4 py-3 border-b border-slate-800 text-right">Timestamp</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 text-slate-300">
                    {jobs.map((job) => (
                      <tr key={job.id} className="hover:bg-slate-900/40 transition">
                        <td className="px-4 py-3">
                          <div className="font-bold text-slate-100 flex items-center gap-2">
                            <FileSpreadsheet className="w-3.5 h-3.5 text-brand-400" />
                            {job.filename}
                          </div>
                          <span className="text-[10px] text-slate-500">{job.id.slice(0, 8)}</span>
                        </td>
                        <td className="px-4 py-3 font-semibold text-cyan-400">
                          {job.entity_type}
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              job.status === 'COMPLETED'
                                ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                                : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                            }`}
                          >
                            {job.status}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <span className="text-emerald-400 font-bold">{job.imported_rows}</span> /{' '}
                          <span className="text-slate-400">{job.total_rows}</span>
                          {job.failed_rows > 0 && (
                            <span className="text-rose-400 block text-[10px]">
                              ({job.failed_rows} failed)
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-right text-[11px] text-slate-400">
                          {new Date(job.created_at).toLocaleDateString()} {new Date(job.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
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
    </div>
  );
};
