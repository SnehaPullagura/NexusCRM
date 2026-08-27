import React, { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { dealDeskService, DealDeskRequest } from '../../services/dealDeskService';
import {
  FileCheck,
  CheckCircle2,
  XCircle,
  Clock,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Spinner } from '../../components/ui/Spinner';

export const DealDeskConsolePage: React.FC = () => {
  const [selectedReq, setSelectedReq] = useState<DealDeskRequest | null>(null);
  const [approvalNote, setApprovalNote] = useState('');

  const { data: requests, isLoading, refetch } = useQuery({
    queryKey: ['deal-desk-requests'],
    queryFn: () => dealDeskService.listRequests(),
  });

  const decisionMutation = useMutation({
    mutationFn: ({ reqId, status }: { reqId: string; status: string }) =>
      dealDeskService.decideRequest(reqId, { status, approval_notes: approvalNote }),
    onSuccess: () => {
      setSelectedReq(null);
      setApprovalNote('');
      refetch();
    },
  });

  const reqList = requests || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
            <FileCheck className="w-7 h-7 text-brand-400" />
            Enterprise Deal Desk & Margin Governance Console
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Commercial delegation of authority approvals, non-standard SLA and payment riders, and gross margin guardrails
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[11px] font-mono text-cyan-400 bg-cyan-500/10 px-3 py-1 rounded-full border border-cyan-500/20 flex items-center gap-1 font-bold">
            <Clock className="w-3 h-3" /> SLA: 4h Turnaround
          </span>
        </div>
      </div>

      {/* Grid: Request Queue and Decision Details */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Request Queue */}
        <div className={selectedReq ? 'lg:col-span-6' : 'lg:col-span-12'}>
          <Card className="glass-card">
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Approval Queue</CardTitle>
              <CardDescription>Opportunity discount and contract exception requests pending review</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              {isLoading ? (
                <div className="py-20 flex justify-center">
                  <Spinner size="lg" className="text-brand-400" />
                </div>
              ) : reqList.length === 0 ? (
                <div className="py-16 text-center text-xs text-slate-500">No pending Deal Desk requests.</div>
              ) : (
                <div className="divide-y divide-slate-800/60">
                  {reqList.map((r) => (
                    <div
                      key={r.id}
                      onClick={() => setSelectedReq(r)}
                      className={`p-4 cursor-pointer transition space-y-2 text-xs ${
                        selectedReq?.id === r.id ? 'bg-brand-950/30 border-l-2 border-brand-500' : 'hover:bg-slate-850/40'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                            r.status === 'APPROVED'
                              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                              : r.status === 'REJECTED'
                              ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                              : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                          }`}
                        >
                          {r.status}
                        </span>
                        <span className="font-mono text-white font-bold">${r.contract_value.toLocaleString()} ARR</span>
                      </div>

                      <h3 className="font-bold text-white text-xs">{r.opportunity_name}</h3>

                      <div className="flex items-center gap-4 text-[11px] text-slate-400 font-mono">
                        <span className="text-amber-400 font-bold">Discount: {r.discount_percentage}%</span>
                        <span>Gross Margin: {r.gross_margin_percentage}%</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Decision & Inspector Panel */}
        {selectedReq && (
          <div className="lg:col-span-6 space-y-4">
            <Card className="glass-card">
              <CardHeader className="pb-3 border-b border-slate-800 bg-slate-950/40">
                <span className="text-[10px] font-mono text-brand-400 font-bold uppercase">Deal Desk Review</span>
                <CardTitle className="text-sm mt-0.5">{selectedReq.opportunity_name}</CardTitle>
              </CardHeader>

              <CardContent className="p-5 space-y-4 text-xs">
                <div className="grid grid-cols-2 gap-3 font-mono">
                  <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                    <span className="text-[10px] text-slate-500">Standard List Price</span>
                    <p className="text-sm font-bold text-slate-300 mt-0.5">
                      ${selectedReq.standard_list_price.toLocaleString()}
                    </p>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                    <span className="text-[10px] text-slate-500">Proposed Net Price</span>
                    <p className="text-sm font-bold text-emerald-400 mt-0.5">
                      ${selectedReq.contract_value.toLocaleString()}
                    </p>
                  </div>
                </div>

                <div>
                  <span className="text-[10px] text-slate-500 font-mono block mb-1">Non-Standard Contract Terms:</span>
                  <div className="flex flex-wrap gap-1">
                    {selectedReq.non_standard_terms.map((t, idx) => (
                      <span key={idx} className="px-2 py-0.5 rounded bg-amber-500/10 text-amber-300 font-mono text-[10px] border border-amber-500/20">
                        {t}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
                  <span className="text-[10px] text-slate-500 font-mono block mb-1">Account Executive Justification:</span>
                  <p className="text-slate-200 text-xs italic">"{selectedReq.business_justification}"</p>
                </div>

                {selectedReq.status === 'PENDING_APPROVAL' && (
                  <div className="space-y-3 pt-3 border-t border-slate-800">
                    <textarea
                      rows={2}
                      placeholder="Add approval stipulation, pricing floor condition, or rejection notes..."
                      value={approvalNote}
                      onChange={(e) => setApprovalNote(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-brand-500 resize-none"
                    />

                    <div className="flex items-center gap-2">
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => decisionMutation.mutate({ reqId: selectedReq.id, status: 'APPROVED' })}
                        disabled={decisionMutation.isPending}
                        className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
                        <span>Approve Exception</span>
                      </Button>

                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => decisionMutation.mutate({ reqId: selectedReq.id, status: 'REJECTED' })}
                        disabled={decisionMutation.isPending}
                        className="flex-1 text-rose-400 hover:bg-rose-500/10 border-rose-500/30"
                      >
                        <XCircle className="w-3.5 h-3.5 mr-1" />
                        <span>Reject Request</span>
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
};
