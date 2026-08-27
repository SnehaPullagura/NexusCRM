import React, { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { dataPipelineService } from '../../services/dataPipelineService';
import { ImportDryRunResponse, ImportEntityType, ImportJobResponse } from '../../types/dataPipeline';
import {
  Upload,
  FileSpreadsheet,
  CheckCircle2,
  AlertTriangle,
  Play,
  Copy,
  ArrowRight,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';

const SAMPLES: Record<ImportEntityType, string> = {
  CUSTOMERS: `name,industry,annual_revenue,website
Anthropic PBC,Artificial Intelligence,500000000,https://anthropic.com
Datadog Inc,Observability Platform,1800000000,https://datadoghq.com
Figma Systems,Design & Prototyping,600000000,https://figma.com`,
  CONTACTS: `first_name,last_name,email,job_title,phone
Dario,Amodei,dario@anthropic.com,CEO,+1-415-555-0101
Olivier,Pomel,olivier@datadoghq.com,Co-Founder,+1-212-555-0102
Dylan,Field,dylan@figma.com,Chief Executive,+1-415-555-0103`,
  LEADS: `first_name,last_name,company_name,email,title,estimated_value
Guillermo,Rauch,Vercel Inc,guillermo@vercel.com,CEO,150000
Spenser,Skarbalus,Scale AI,spenser@scale.com,VP Product,250000
Peter,Levine,Andreessen Horowitz,peter@a16z.com,Partner,100000`,
  PRODUCTS: `name,sku,unit_price,description
Nexus Enterprise Platform,SKU-NX-ENT,49000,Annual full enterprise CRM tier
Dedicated Private VPC Cluster,SKU-NX-VPC,12000,Single-tenant dedicated infrastructure
24/7 Platinum SLA Support,SKU-NX-SUP,8000,Under 15min response SLA package`,
};

export const CsvImporterWidget: React.FC = () => {
  const queryClient = useQueryClient();
  const [entityType, setEntityType] = useState<ImportEntityType>('CUSTOMERS');
  const [csvContent, setCsvContent] = useState<string>(SAMPLES.CUSTOMERS);
  const [dryRunResult, setDryRunResult] = useState<ImportDryRunResponse | null>(null);
  const [lastJob, setLastJob] = useState<ImportJobResponse | null>(null);

  // 1. Dry Run Mutation
  const dryRunMutation = useMutation({
    mutationFn: () => dataPipelineService.dryRunImport(entityType, csvContent),
    onSuccess: (data) => {
      setDryRunResult(data);
      setLastJob(null);
    },
  });

  // 2. Execute Import Mutation
  const executeMutation = useMutation({
    mutationFn: () =>
      dataPipelineService.executeImport(entityType, csvContent, `${entityType.toLowerCase()}_import.csv`),
    onSuccess: (job) => {
      setLastJob(job);
      setDryRunResult(null);
      queryClient.invalidateQueries({ queryKey: ['import-jobs'] });
      queryClient.invalidateQueries({ queryKey: [entityType.toLowerCase()] });
    },
  });

  const handleEntityChange = (type: ImportEntityType) => {
    setEntityType(type);
    setCsvContent(SAMPLES[type]);
    setDryRunResult(null);
    setLastJob(null);
  };

  return (
    <div className="space-y-6">
      {/* Step 1: Choose Entity */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider mr-2">
          Target Entity:
        </span>
        {(['CUSTOMERS', 'CONTACTS', 'LEADS', 'PRODUCTS'] as ImportEntityType[]).map((type) => (
          <button
            key={type}
            onClick={() => handleEntityChange(type)}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition flex items-center gap-1.5 ${
              entityType === type
                ? 'bg-brand-600 text-white shadow-lg shadow-brand-500/25 border border-brand-500/50'
                : 'bg-slate-900/80 text-slate-400 hover:text-slate-200 border border-slate-800'
            }`}
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            {type}
          </button>
        ))}
      </div>

      {/* Step 2: CSV Data Input */}
      <Card className="glass-card">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-base flex items-center gap-2">
                <Upload className="w-4 h-4 text-brand-400" />
                Raw CSV Data Input
              </CardTitle>
              <CardDescription>
                Paste comma-separated rows or load template columns
              </CardDescription>
            </div>
            <Button
              variant="outline"
              size="sm"
              leftIcon={<Copy className="w-3 h-3" />}
              onClick={() => setCsvContent(SAMPLES[entityType])}
            >
              Load Sample Data
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <textarea
            rows={7}
            value={csvContent}
            onChange={(e) => setCsvContent(e.target.value)}
            placeholder="name,industry,annual_revenue&#10;Acme Corp,Manufacturing,5000000"
            className="w-full bg-slate-950/80 border border-slate-800 rounded-xl p-3 text-xs text-slate-200 font-mono focus:outline-none focus:border-brand-500 resize-y"
          />

          <div className="flex items-center justify-between">
            <p className="text-[11px] text-slate-500">
              * Headers are auto-detected from row 1. First column with matching name will be mapped.
            </p>
            <div className="flex items-center gap-2">
              <Button
                variant="primary"
                size="sm"
                leftIcon={<Play className="w-3.5 h-3.5" />}
                onClick={() => dryRunMutation.mutate()}
                disabled={dryRunMutation.isPending || !csvContent.trim()}
              >
                {dryRunMutation.isPending ? 'Validating...' : 'Validate Dry-Run'}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Step 3: Validation Dry-Run Result Preview */}
      {dryRunResult && (
        <Card className="glass-card border-brand-500/30">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-base flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  Validation Summary
                </CardTitle>
                <CardDescription>
                  Dry-run verification completed before executing database writes
                </CardDescription>
              </div>
              <Button
                variant="primary"
                size="sm"
                leftIcon={<ArrowRight className="w-3.5 h-3.5" />}
                onClick={() => executeMutation.mutate()}
                disabled={executeMutation.isPending || dryRunResult.valid_rows_count === 0}
              >
                {executeMutation.isPending ? 'Ingesting Data...' : `Execute Import (${dryRunResult.valid_rows_count} Rows)`}
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Summary Counters */}
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
                <span className="text-slate-500 block text-[11px]">Total Rows</span>
                <span className="text-lg font-bold text-slate-100 font-mono">
                  {dryRunResult.total_rows}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
                <span className="text-slate-500 block text-[11px]">Valid & Ready</span>
                <span className="text-lg font-bold text-emerald-400 font-mono">
                  {dryRunResult.valid_rows_count}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
                <span className="text-slate-500 block text-[11px]">Errors Flagged</span>
                <span className="text-lg font-bold text-rose-400 font-mono">
                  {dryRunResult.invalid_rows_count}
                </span>
              </div>
            </div>

            {/* Error List */}
            {dryRunResult.errors.length > 0 && (
              <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 space-y-1.5">
                <div className="flex items-center gap-1.5 text-xs font-bold text-rose-400">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  <span>Row Validation Errors</span>
                </div>
                <div className="max-h-28 overflow-y-auto space-y-1">
                  {dryRunResult.errors.map((err, i) => (
                    <p key={i} className="text-[11px] text-rose-300 font-mono">
                      • Row {err.row_index}: {err.message}
                    </p>
                  ))}
                </div>
              </div>
            )}

            {/* Preview Table */}
            {dryRunResult.preview_data.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-xs font-semibold text-slate-300">Data Preview (First 10 Rows)</h4>
                <div className="overflow-x-auto rounded-xl border border-slate-800">
                  <table className="w-full text-left text-xs font-mono">
                    <thead className="bg-slate-950 text-slate-400 uppercase text-[10px]">
                      <tr>
                        {dryRunResult.detected_headers.map((h, i) => (
                          <th key={i} className="px-3 py-2 border-b border-slate-800">
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60 bg-slate-900/40 text-slate-300">
                      {dryRunResult.preview_data.map((row, idx) => (
                        <tr key={idx} className="hover:bg-slate-800/30">
                          {dryRunResult.detected_headers.map((h, i) => {
                            const val = row[h.trim().toLowerCase().replace(' ', '_')] || row[h] || '';
                            return (
                              <td key={i} className="px-3 py-1.5 whitespace-nowrap">
                                {String(val)}
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Success Notification */}
      {lastJob && (
        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-400" />
            <div>
              <p className="text-xs font-bold">Import Ingestion Completed Successfully!</p>
              <p className="text-[11px] text-emerald-400/80 font-mono">
                {lastJob.imported_rows} {lastJob.entity_type.toLowerCase()} records inserted • Job ID: {lastJob.id.slice(0, 8)}
              </p>
            </div>
          </div>
          <span className="px-2.5 py-1 rounded bg-emerald-500/20 text-emerald-300 font-bold text-xs font-mono">
            {lastJob.status}
          </span>
        </div>
      )}
    </div>
  );
};
