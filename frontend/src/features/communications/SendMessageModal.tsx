import React, { useEffect, useState } from 'react';
import { communicationService } from '../../services/communicationService';
import { crmService } from '../../services/crmService';
import { Customer } from '../../types/crm';
import { CommunicationChannel, MessageTemplate } from '../../types/communications';
import { Modal } from '../../components/ui/Modal';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { Send, AlertCircle } from 'lucide-react';

interface SendMessageModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  defaultCustomerId?: string;
  defaultRecipient?: string;
}

export const SendMessageModal: React.FC<SendMessageModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  defaultCustomerId,
  defaultRecipient,
}) => {
  const [channel, setChannel] = useState<CommunicationChannel>('EMAIL');
  const [recipient, setRecipient] = useState(defaultRecipient || '');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [selectedTemplateId, setSelectedTemplateId] = useState('');
  const [templates, setTemplates] = useState<MessageTemplate[]>([]);
  const [customerId, setCustomerId] = useState(defaultCustomerId || '');
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      communicationService.listTemplates().then((res) => {
        setTemplates(res);
      });
      crmService.listCustomers({ page: 1, page_size: 100 }).then((res) => {
        setCustomers(res.data);
      });
      if (defaultRecipient) setRecipient(defaultRecipient);
      if (defaultCustomerId) setCustomerId(defaultCustomerId);
    }
  }, [isOpen, defaultCustomerId, defaultRecipient]);

  const handleTemplateSelect = (templateId: string) => {
    setSelectedTemplateId(templateId);
    const tpl = templates.find((t) => t.id === templateId);
    if (tpl) {
      setChannel(tpl.channel);
      setSubject(tpl.subject || '');
      setBody(tpl.body);
    }
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!recipient.trim() || !body.trim()) {
      setError('Please provide a recipient and message body.');
      return;
    }

    setError(null);
    setIsLoading(true);
    try {
      await communicationService.sendMessage({
        channel,
        recipient: recipient.trim(),
        subject: subject.trim() || undefined,
        body: body.trim(),
        template_id: selectedTemplateId || undefined,
        customer_id: customerId || undefined,
      });
      setRecipient('');
      setSubject('');
      setBody('');
      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err.response?.data?.error?.message || 'Failed to send message.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Compose Omnichannel Message"
      description="Send email, SMS, or log phone/WhatsApp conversation with template interpolation."
      maxWidth="md"
    >
      {error && (
        <div className="mb-4 rounded-lg bg-rose-500/10 border border-rose-500/30 p-3 flex items-start gap-2.5 text-xs text-rose-300">
          <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSend} className="space-y-4">
        {/* Template Picker */}
        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-slate-300">Choose Template (Optional)</label>
          <select
            value={selectedTemplateId}
            onChange={(e) => handleTemplateSelect(e.target.value)}
            className="block w-full rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-xs text-slate-100 focus:border-brand-500 focus:outline-none"
          >
            <option value="">-- Write Custom Message --</option>
            {templates.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name} ({t.channel})
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-300">Channel</label>
            <select
              value={channel}
              onChange={(e) => setChannel(e.target.value as CommunicationChannel)}
              className="block w-full rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-xs text-slate-100 focus:border-brand-500 focus:outline-none"
            >
              <option value="EMAIL">Email</option>
              <option value="SMS">SMS Text</option>
              <option value="WHATSAPP">WhatsApp</option>
              <option value="PHONE_CALL">Phone Call Log</option>
              <option value="INTERNAL_NOTE">Internal Note</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-300">Related Account</label>
            <select
              value={customerId}
              onChange={(e) => setCustomerId(e.target.value)}
              className="block w-full rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-xs text-slate-100 focus:border-brand-500 focus:outline-none"
            >
              <option value="">-- No Account Link --</option>
              {customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <Input
          label="Recipient (Email or Phone Number)"
          placeholder="bruce@wayne.com or +1 555-0192"
          value={recipient}
          onChange={(e) => setRecipient(e.target.value)}
          required
        />

        {channel === 'EMAIL' && (
          <Input
            label="Email Subject"
            placeholder="Follow-up on our conversation"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
          />
        )}

        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-slate-300">Message Body</label>
          <textarea
            rows={5}
            placeholder="Type your message or use {{variable}} tokens..."
            value={body}
            onChange={(e) => setBody(e.target.value)}
            className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-brand-500 font-mono"
            required
          />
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
            rightIcon={<Send className="w-3.5 h-3.5" />}
          >
            Send & Log
          </Button>
        </div>
      </form>
    </Modal>
  );
};
