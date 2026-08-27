import React, { useState } from 'react';
import { crmService } from '../../services/crmService';
import { CustomerStatus, CustomerTier } from '../../types/crm';
import { Modal } from '../../components/ui/Modal';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { Building2, Globe, Mail, Phone, DollarSign, Users, AlertCircle } from 'lucide-react';

interface CreateCustomerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const CreateCustomerModal: React.FC<CreateCustomerModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  const [name, setName] = useState('');
  const [industry, setIndustry] = useState('');
  const [tier, setTier] = useState<CustomerTier>('TIER_2');
  const [status, setStatus] = useState<CustomerStatus>('PROSPECT');
  const [website, setWebsite] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [revenue, setRevenue] = useState<number>(0);
  const [employeeCount, setEmployeeCount] = useState<number>(10);
  const [city, setCity] = useState('');
  const [country, setCountry] = useState('United States');
  const [tags, setTags] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Please provide a company / customer name.');
      return;
    }

    setError(null);
    setIsLoading(true);
    try {
      await crmService.createCustomer({
        name: name.trim(),
        industry: industry.trim() || undefined,
        tier,
        status,
        website: website.trim() || undefined,
        phone: phone.trim() || undefined,
        email: email.trim() || undefined,
        annual_revenue: revenue,
        employee_count: employeeCount,
        city: city.trim() || undefined,
        country: country.trim(),
        tags: tags.trim() || undefined,
        notes: notes.trim() || undefined,
      });
      setName('');
      setIndustry('');
      setWebsite('');
      setPhone('');
      setEmail('');
      setRevenue(0);
      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err.response?.data?.error?.message || 'Failed to create customer.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Create New Customer Account"
      description="Register a company account record, baseline segmentation, and estimated annual revenue."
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
            label="Company Name"
            placeholder="Acme Global Inc."
            value={name}
            onChange={(e) => setName(e.target.value)}
            leftIcon={<Building2 className="w-4 h-4" />}
            required
          />
          <Input
            label="Industry"
            placeholder="e.g. Fintech, Healthcare, SaaS"
            value={industry}
            onChange={(e) => setIndustry(e.target.value)}
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-300">Account Tier</label>
            <select
              value={tier}
              onChange={(e) => setTier(e.target.value as CustomerTier)}
              className="block w-full rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-xs text-slate-100 focus:border-brand-500 focus:outline-none"
            >
              <option value="TIER_1">Tier 1 (Strategic / Large)</option>
              <option value="TIER_2">Tier 2 (Mid-Market)</option>
              <option value="TIER_3">Tier 3 (Small Business)</option>
              <option value="ENTERPRISE">Enterprise</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-300">Lifecycle Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as CustomerStatus)}
              className="block w-full rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-xs text-slate-100 focus:border-brand-500 focus:outline-none"
            >
              <option value="LEAD">Lead</option>
              <option value="PROSPECT">Prospect</option>
              <option value="ACTIVE_CUSTOMER">Active Customer</option>
              <option value="VIP">VIP Customer</option>
              <option value="CHURN_RISK">Churn Risk</option>
              <option value="CHURNED">Churned</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <Input
            label="Website"
            placeholder="https://acme.com"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
            leftIcon={<Globe className="w-4 h-4" />}
          />
          <Input
            label="Primary Phone"
            placeholder="+1 (555) 123-4567"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            leftIcon={<Phone className="w-4 h-4" />}
          />
          <Input
            label="Primary Email"
            type="email"
            placeholder="info@acme.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            leftIcon={<Mail className="w-4 h-4" />}
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-300">Annual Revenue ($ USD)</label>
            <div className="relative">
              <DollarSign className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="number"
                min="0"
                step="10000"
                placeholder="500000"
                value={revenue}
                onChange={(e) => setRevenue(parseFloat(e.target.value) || 0)}
                className="w-full bg-slate-900 border border-slate-800 rounded-lg pl-9 pr-3 py-2 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-brand-500"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-300">Employee Count</label>
            <div className="relative">
              <Users className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="number"
                min="1"
                placeholder="50"
                value={employeeCount}
                onChange={(e) => setEmployeeCount(parseInt(e.target.value) || 1)}
                className="w-full bg-slate-900 border border-slate-800 rounded-lg pl-9 pr-3 py-2 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-brand-500"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <Input
            label="City"
            placeholder="San Francisco"
            value={city}
            onChange={(e) => setCity(e.target.value)}
          />
          <Input
            label="Country"
            placeholder="United States"
            value={country}
            onChange={(e) => setCountry(e.target.value)}
          />
          <Input
            label="Tags"
            placeholder="SaaS, Enterprise"
            value={tags}
            onChange={(e) => setTags(e.target.value)}
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-slate-300">Internal Account Notes</label>
          <textarea
            rows={2}
            placeholder="Initial onboarding notes, strategic goals..."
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
            Create Customer Account
          </Button>
        </div>
      </form>
    </Modal>
  );
};
