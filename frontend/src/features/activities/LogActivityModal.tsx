import React, { useState } from 'react';
import { crmService } from '../../services/crmService';
import { ActivityType } from '../../types/crm';
import { Modal } from '../../components/ui/Modal';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { Phone, Mail, Users, FileText, AlertCircle, Sparkles } from 'lucide-react';

interface LogActivityModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  customerId?: string;
  contactId?: string;
  defaultType?: ActivityType;
}

export const LogActivityModal: React.FC<LogActivityModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  customerId,
  contactId,
  defaultType = 'CALL',
}) => {
  const [activityType, setActivityType] = useState<ActivityType>(defaultType);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [duration, setDuration] = useState<number>(15);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Please provide a title or summary for this activity.');
      return;
    }

    setError(null);
    setIsLoading(true);
    try {
      await crmService.logActivity({
        activity_type: activityType,
        title: title.trim(),
        description: description.trim() || undefined,
        duration_minutes: duration,
        customer_id: customerId,
        contact_id: contactId,
      });
      setTitle('');
      setDescription('');
      setDuration(15);
      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err.response?.data?.error?.message || 'Failed to log activity.');
    } finally {
      setIsLoading(false);
    }
  };

  const types: { type: ActivityType; label: string; icon: React.ElementType }[] = [
    { type: 'CALL', label: 'Phone Call', icon: Phone },
    { type: 'MEETING', label: 'Meeting', icon: Users },
    { type: 'EMAIL', label: 'Email', icon: Mail },
    { type: 'NOTE', label: 'Internal Note', icon: FileText },
    { type: 'DEMO', label: 'Product Demo', icon: Sparkles },
  ];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Log Customer Touchpoint / Activity"
      description="Record an interaction, call summary, meeting notes, or follow-up."
      maxWidth="md"
    >
      {error && (
        <div className="mb-4 rounded-lg bg-rose-500/10 border border-rose-500/30 p-3 flex items-start gap-2.5 text-xs text-rose-300">
          <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Activity Type Selector */}
        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-slate-300">Interaction Type</label>
          <div className="grid grid-cols-5 gap-1.5">
            {types.map((t) => {
              const Icon = t.icon;
              const isSelected = activityType === t.type;
              return (
                <button
                  key={t.type}
                  type="button"
                  onClick={() => setActivityType(t.type)}
                  className={`flex flex-col items-center justify-center p-2 rounded-lg border text-xs transition ${
                    isSelected
                      ? 'bg-brand-500/20 border-brand-500/60 text-brand-300 font-semibold'
                      : 'bg-slate-900 border-slate-800 text-slate-400 hover:bg-slate-800'
                  }`}
                >
                  <Icon className="w-4 h-4 mb-1" />
                  <span className="text-[10px]">{t.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <Input
          label="Title / Subject"
          placeholder="e.g. Discovery Call with CTO on Enterprise Security"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-300">Duration (Minutes)</label>
            <input
              type="number"
              min="0"
              step="5"
              value={duration}
              onChange={(e) => setDuration(parseInt(e.target.value) || 0)}
              className="block w-full rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-xs text-slate-100 focus:border-brand-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-slate-300">Detailed Notes / Outcome</label>
          <textarea
            rows={4}
            placeholder="Key discussion points, objections, next steps agreed upon..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="block w-full rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-xs text-slate-100 placeholder-slate-500 focus:border-brand-500 focus:outline-none"
          />
        </div>

        <div className="pt-4 border-t border-slate-800 flex justify-end gap-2.5">
          <Button type="button" variant="outline" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" size="sm" isLoading={isLoading}>
            Log Activity
          </Button>
        </div>
      </form>
    </Modal>
  );
};
