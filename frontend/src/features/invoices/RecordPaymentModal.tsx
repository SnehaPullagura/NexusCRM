import React, { useState } from 'react';
import { financeService } from '../../services/financeService';
import { Invoice } from '../../types/finance';
import { Modal } from '../../components/ui/Modal';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { DollarSign, CreditCard, AlertCircle } from 'lucide-react';

interface RecordPaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  invoice?: Invoice | null;
}

export const RecordPaymentModal: React.FC<RecordPaymentModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  invoice,
}) => {
  const [amount, setAmount] = useState(invoice?.amount_due || 0);
  const [reference, setReference] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  React.useEffect(() => {
    if (invoice) {
      setAmount(invoice.amount_due);
    }
  }, [invoice]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!invoice) return;
    if (amount <= 0 || amount > invoice.amount_due) {
      setError(`Payment amount must be between $0.01 and the remaining balance of $${invoice.amount_due.toFixed(2)}`);
      return;
    }

    setError(null);
    setIsLoading(true);
    try {
      await financeService.recordPayment(invoice.id, {
        amount: Number(amount),
        payment_reference: reference.trim() || undefined,
        notes: notes.trim() || undefined,
      });
      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err.response?.data?.error?.message || 'Failed to record payment.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Record Payment for ${invoice?.invoice_number}`}
      description="Apply full or partial wire / credit card payment to outstanding customer balance."
      maxWidth="md"
    >
      {error && (
        <div className="mb-4 rounded-lg bg-rose-500/10 border border-rose-500/30 p-3 flex items-start gap-2.5 text-xs text-rose-300">
          <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="p-3 bg-slate-900/60 rounded-xl border border-slate-800 text-xs font-mono space-y-1">
          <div className="flex justify-between text-slate-400">
            <span>Total Invoiced:</span>
            <span>${invoice?.total_amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
          </div>
          <div className="flex justify-between text-emerald-400">
            <span>Already Paid:</span>
            <span>${invoice?.amount_paid.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
          </div>
          <div className="flex justify-between font-bold text-amber-400 pt-1 border-t border-slate-800">
            <span>Current Outstanding Balance:</span>
            <span>${invoice?.amount_due.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
          </div>
        </div>

        <Input
          label="Payment Amount ($)"
          type="number"
          step="0.01"
          min="0.01"
          max={invoice?.amount_due}
          value={amount}
          onChange={(e) => setAmount(parseFloat(e.target.value) || 0)}
          leftIcon={<DollarSign className="w-4 h-4" />}
          required
        />

        <Input
          label="Payment Reference / Transaction ID"
          placeholder="e.g. WIRE-99824, STRIPE-ch_123"
          value={reference}
          onChange={(e) => setReference(e.target.value)}
          leftIcon={<CreditCard className="w-4 h-4" />}
        />

        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-slate-300">Notes (Optional)</label>
          <textarea
            rows={2}
            placeholder="Payment details, bank notes..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-xs text-slate-200 focus:outline-none focus:border-brand-500"
          />
        </div>

        <div className="pt-4 border-t border-slate-800 flex justify-end gap-2.5">
          <Button type="button" variant="outline" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" size="sm" isLoading={isLoading}>
            Record Payment
          </Button>
        </div>
      </form>
    </Modal>
  );
};
