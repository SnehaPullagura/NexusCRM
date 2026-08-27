import React, { useEffect, useState } from 'react';
import { pipelineService } from '../../services/pipelineService';
import { crmService } from '../../services/crmService';
import { Customer } from '../../types/crm';
import { Pipeline } from '../../types/pipeline';
import { Modal } from '../../components/ui/Modal';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { DollarSign, AlertCircle } from 'lucide-react';

interface CreateOpportunityModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  defaultPipelineId?: string;
  defaultStageId?: string;
}

export const CreateOpportunityModal: React.FC<CreateOpportunityModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  defaultPipelineId,
  defaultStageId,
}) => {
  const [title, setTitle] = useState('');
  const [customerId, setCustomerId] = useState('');
  const [pipelineId, setPipelineId] = useState(defaultPipelineId || '');
  const [stageId, setStageId] = useState(defaultStageId || '');
  const [amount, setAmount] = useState<number>(25000);
  const [winProbability, setWinProbability] = useState<number | undefined>(undefined);
  const [closeDate, setCloseDate] = useState('');
  const [notes, setNotes] = useState('');
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [pipelines, setPipelines] = useState<Pipeline[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      crmService.listCustomers({ page: 1, page_size: 100 }).then((res) => {
        setCustomers(res.data);
        if (res.data.length > 0 && !customerId) {
          setCustomerId(res.data[0].id);
        }
      });

      pipelineService.listPipelines().then((pipes) => {
        setPipelines(pipes);
        const selPipe = pipes.find((p) => p.id === (defaultPipelineId || pipelineId)) || pipes[0];
        if (selPipe) {
          setPipelineId(selPipe.id);
          const selStage = selPipe.stages.find((s) => s.id === defaultStageId) || selPipe.stages[0];
          if (selStage) {
            setStageId(selStage.id);
            setWinProbability(selStage.win_probability);
          }
        }
      });
    }
  }, [isOpen, defaultPipelineId, defaultStageId]);

  const selectedPipeline = pipelines.find((p) => p.id === pipelineId);

  const handleStageChange = (newStageId: string) => {
    setStageId(newStageId);
    const stage = selectedPipeline?.stages.find((s) => s.id === newStageId);
    if (stage) {
      setWinProbability(stage.win_probability);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !customerId || !pipelineId || !stageId) {
      setError('Please provide deal title, customer account, and target pipeline stage.');
      return;
    }

    setError(null);
    setIsLoading(true);
    try {
      await pipelineService.createOpportunity({
        title: title.trim(),
        customer_id: customerId,
        pipeline_id: pipelineId,
        stage_id: stageId,
        amount,
        win_probability: winProbability,
        expected_close_date: closeDate ? new Date(closeDate).toISOString() : undefined,
        notes: notes.trim() || undefined,
      });
      setTitle('');
      setNotes('');
      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err.response?.data?.error?.message || 'Failed to create opportunity.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Create Sales Deal Opportunity"
      description="Track expected revenue, target pipeline stage, close date, and win probability."
      maxWidth="md"
    >
      {error && (
        <div className="mb-4 rounded-lg bg-rose-500/10 border border-rose-500/30 p-3 flex items-start gap-2.5 text-xs text-rose-300">
          <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Opportunity Title"
          placeholder="e.g. Enterprise Cloud Migration Deal"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />

        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-slate-300">Customer Account</label>
          <select
            value={customerId}
            onChange={(e) => setCustomerId(e.target.value)}
            className="block w-full rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-xs text-slate-100 focus:border-brand-500 focus:outline-none"
            required
          >
            {customers.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} ({c.industry || 'General'})
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-300">Sales Pipeline</label>
            <select
              value={pipelineId}
              onChange={(e) => {
                const newPipeId = e.target.value;
                setPipelineId(newPipeId);
                const p = pipelines.find((pipe) => pipe.id === newPipeId);
                if (p && p.stages.length > 0) {
                  setStageId(p.stages[0].id);
                  setWinProbability(p.stages[0].win_probability);
                }
              }}
              className="block w-full rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-xs text-slate-100 focus:border-brand-500 focus:outline-none"
            >
              {pipelines.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-300">Pipeline Stage</label>
            <select
              value={stageId}
              onChange={(e) => handleStageChange(e.target.value)}
              className="block w-full rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-xs text-slate-100 focus:border-brand-500 focus:outline-none"
            >
              {selectedPipeline?.stages.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.win_probability}%)
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-300">Deal Amount ($ USD)</label>
            <div className="relative">
              <DollarSign className="w-4 h-4 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="number"
                min="0"
                step="1000"
                value={amount}
                onChange={(e) => setAmount(parseFloat(e.target.value) || 0)}
                className="w-full bg-slate-900 border border-slate-800 rounded-lg pl-8 pr-3 py-2 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-brand-500"
                required
              />
            </div>
          </div>

          <Input
            label="Expected Close Date"
            type="date"
            value={closeDate}
            onChange={(e) => setCloseDate(e.target.value)}
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-slate-300">Opportunity Notes</label>
          <textarea
            rows={2}
            placeholder="Commercial terms, key decision maker requirements..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-brand-500"
          />
        </div>

        <div className="pt-4 border-t border-slate-800 flex justify-end gap-2.5">
          <Button type="button" variant="outline" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" size="sm" isLoading={isLoading}>
            Create Deal
          </Button>
        </div>
      </form>
    </Modal>
  );
};
