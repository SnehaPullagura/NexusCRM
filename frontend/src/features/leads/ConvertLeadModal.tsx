import React, { useEffect, useState } from 'react';
import { pipelineService } from '../../services/pipelineService';
import { Lead, Pipeline } from '../../types/pipeline';
import { Modal } from '../../components/ui/Modal';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { ArrowRight, Building2, User, DollarSign, AlertCircle, CheckCircle2 } from 'lucide-react';

interface ConvertLeadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (result: any) => void;
  lead: Lead | null;
}

export const ConvertLeadModal: React.FC<ConvertLeadModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  lead,
}) => {
  const [opportunityTitle, setOpportunityTitle] = useState('');
  const [opportunityAmount, setOpportunityAmount] = useState<number>(0);
  const [pipelineId, setPipelineId] = useState('');
  const [pipelines, setPipelines] = useState<Pipeline[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (isOpen && lead) {
      setOpportunityTitle(`${lead.company_name} — Initial Engagement`);
      setOpportunityAmount(lead.estimated_budget || 0);

      pipelineService.listPipelines().then((res) => {
        setPipelines(res);
        const def = res.find((p) => p.is_default) || res[0];
        if (def) setPipelineId(def.id);
      });
    }
  }, [isOpen, lead]);

  if (!lead) return null;

  const handleConvert = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const result = await pipelineService.convertLead(lead.id, {
        opportunity_title: opportunityTitle.trim(),
        opportunity_amount: opportunityAmount,
        pipeline_id: pipelineId || undefined,
      });
      onSuccess(result);
      onClose();
    } catch (err: any) {
      setError(err.response?.data?.error?.message || 'Failed to convert lead.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Convert Lead into Accounts & Deals"
      description="1-Click conversion transforms this lead into a permanent Customer Account, Contact Person, and Sales Opportunity."
      maxWidth="md"
    >
      {error && (
        <div className="mb-4 rounded-lg bg-rose-500/10 border border-rose-500/30 p-3 flex items-start gap-2.5 text-xs text-rose-300">
          <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* Summary Box */}
      <div className="mb-4 p-3.5 rounded-xl bg-brand-950/40 border border-brand-500/20 space-y-2 text-xs">
        <div className="flex items-center gap-2 text-brand-300 font-semibold">
          <CheckCircle2 className="w-4 h-4 text-brand-400" />
          <span>Conversion Blueprint</span>
        </div>
        <div className="grid grid-cols-2 gap-2 text-slate-300 pt-1 border-t border-brand-500/10">
          <div className="flex items-center gap-2">
            <Building2 className="w-3.5 h-3.5 text-slate-400" />
            <span>Account: <strong>{lead.company_name}</strong></span>
          </div>
          <div className="flex items-center gap-2">
            <User className="w-3.5 h-3.5 text-slate-400" />
            <span>Contact: <strong>{lead.full_name}</strong></span>
          </div>
        </div>
      </div>

      <form onSubmit={handleConvert} className="space-y-4">
        <Input
          label="Deal Opportunity Title"
          value={opportunityTitle}
          onChange={(e) => setOpportunityTitle(e.target.value)}
          required
        />

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-300">Target Pipeline</label>
            <select
              value={pipelineId}
              onChange={(e) => setPipelineId(e.target.value)}
              className="block w-full rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-xs text-slate-100 focus:border-brand-500 focus:outline-none"
            >
              {pipelines.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} {p.is_default ? '(Default)' : ''}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-300">Deal Value ($ USD)</label>
            <div className="relative">
              <DollarSign className="w-4 h-4 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="number"
                min="0"
                step="5000"
                value={opportunityAmount}
                onChange={(e) => setOpportunityAmount(parseFloat(e.target.value) || 0)}
                className="w-full bg-slate-900 border border-slate-800 rounded-lg pl-8 pr-3 py-2 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-brand-500"
              />
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-slate-800 flex justify-end gap-2.5">
          <Button type="button" variant="outline" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            size="sm"
            isLoading={isLoading}
            rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
          >
            Execute Conversion
          </Button>
        </div>
      </form>
    </Modal>
  );
};
