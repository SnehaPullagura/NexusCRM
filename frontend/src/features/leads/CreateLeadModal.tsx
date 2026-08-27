import React, { useState } from 'react';
import { pipelineService } from '../../services/pipelineService';
import { LeadPriority, LeadSource } from '../../types/pipeline';
import { Modal } from '../../components/ui/Modal';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { User, Building2, Mail, Phone, DollarSign, AlertCircle } from 'lucide-react';

interface CreateLeadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const CreateLeadModal: React.FC<CreateLeadModalProps> = ({ isOpen, onClose, onSuccess }) => {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [jobTitle, setJobTitle] = useState('');
  const [source, setSource] = useState<LeadSource>('WEBSITE');
  const [priority, setPriority] = useState<LeadPriority>('HIGH');
  const [budget, setBudget] = useState<number>(50000);
  const [industry, setIndustry] = useState('');
  const [city, setCity] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firstName.trim() || !lastName.trim() || !companyName.trim() || !email.trim()) {
      setError('Please provide lead name, email, and target company.');
      return;
    }

    setError(null);
    setIsLoading(true);
    try {
      await pipelineService.createLead({
        first_name: firstName.trim(),
        last_name: lastName.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim() || undefined,
        company_name: companyName.trim(),
        job_title: jobTitle.trim() || undefined,
        source,
        priority,
        estimated_budget: budget,
        industry: industry.trim() || undefined,
        city: city.trim() || undefined,
        notes: notes.trim() || undefined,
      });
      setFirstName('');
      setLastName('');
      setEmail('');
      setCompanyName('');
      setNotes('');
      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err.response?.data?.error?.message || 'Failed to capture lead.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Capture Sales Lead"
      description="Record new inbound inquiry or outbound prospect with automatic heuristic score computation."
      maxWidth="lg"
    >
      {error && (
        <div className="mb-4 rounded-lg bg-rose-500/10 border border-rose-500/30 p-3 flex items-start gap-2.5 text-xs text-rose-300">
          <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <Input
            label="First Name"
            placeholder="Tony"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            leftIcon={<User className="w-4 h-4" />}
            required
          />
          <Input
            label="Last Name"
            placeholder="Stark"
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            required
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Input
            label="Company Name"
            placeholder="Stark Industries Inc."
            value={companyName}
            onChange={(e) => setCompanyName(e.target.value)}
            leftIcon={<Building2 className="w-4 h-4" />}
            required
          />
          <Input
            label="Job Title"
            placeholder="Chief Executive Officer"
            value={jobTitle}
            onChange={(e) => setJobTitle(e.target.value)}
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Input
            label="Email Address"
            type="email"
            placeholder="tony@starkindustries.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            leftIcon={<Mail className="w-4 h-4" />}
            required
          />
          <Input
            label="Phone Number"
            placeholder="+1 (555) 890-1234"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            leftIcon={<Phone className="w-4 h-4" />}
          />
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-300">Lead Source</label>
            <select
              value={source}
              onChange={(e) => setSource(e.target.value as LeadSource)}
              className="block w-full rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-xs text-slate-100 focus:border-brand-500 focus:outline-none"
            >
              <option value="WEBSITE">Website (Inbound)</option>
              <option value="REFERRAL">Referral / Word of Mouth</option>
              <option value="PARTNER">Partner Channel</option>
              <option value="PAID_ADS">Paid Campaign</option>
              <option value="ORGANIC_SEARCH">Organic Search / SEO</option>
              <option value="COLD_OUTREACH">Cold Outreach</option>
              <option value="EVENT_CONFERENCE">Conference / Event</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-300">Lead Priority</label>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as LeadPriority)}
              className="block w-full rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-xs text-slate-100 focus:border-brand-500 focus:outline-none"
            >
              <option value="URGENT">Urgent 🔥</option>
              <option value="HIGH">High Priority</option>
              <option value="MEDIUM">Medium</option>
              <option value="LOW">Low</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-300">Estimated Budget ($)</label>
            <div className="relative">
              <DollarSign className="w-4 h-4 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="number"
                min="0"
                step="5000"
                value={budget}
                onChange={(e) => setBudget(parseFloat(e.target.value) || 0)}
                className="w-full bg-slate-900 border border-slate-800 rounded-lg pl-8 pr-3 py-2 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-brand-500"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Input
            label="Industry"
            placeholder="Aerospace, Defense, SaaS"
            value={industry}
            onChange={(e) => setIndustry(e.target.value)}
          />
          <Input
            label="City / Location"
            placeholder="New York, NY"
            value={city}
            onChange={(e) => setCity(e.target.value)}
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-slate-300">Qualification Notes</label>
          <textarea
            rows={2}
            placeholder="Inbound inquiry scope, timeline requirements..."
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
            Capture Lead
          </Button>
        </div>
      </form>
    </Modal>
  );
};
