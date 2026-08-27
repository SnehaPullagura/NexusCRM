import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { crmService } from '../../services/crmService';
import { ActivityType, CustomerStatus, CustomerTier } from '../../types/crm';
import {
  ArrowLeft,
  Building2,
  Mail,
  Globe,
  DollarSign,
  Users,
  HeartPulse,
  AlertTriangle,
  Activity as ActivityIcon,
  Sparkles,
  PhoneCall,
  UserPlus,
  Plus,
  CheckCircle2,
  FileText,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Table, TableBody, TableCell, TableHead, TableHeaderCell, TableRow } from '../../components/ui/Table';
import { Spinner } from '../../components/ui/Spinner';
import { Input } from '../../components/ui/Input';
import { LogActivityModal } from '../activities/LogActivityModal';
import { CreateContactModal } from '../contacts/CreateContactModal';

export const CustomerDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [activeTab, setActiveTab] = useState<'timeline' | 'contacts' | 'profile'>('timeline');

  // Modals state
  const [logModalOpen, setLogModalOpen] = useState(false);
  const [logActivityType, setLogActivityType] = useState<ActivityType>('CALL');
  const [addContactModalOpen, setAddContactModalOpen] = useState(false);

  // Edit customer state
  const [editSuccess, setEditSuccess] = useState(false);
  const [editLoading, setEditLoading] = useState(false);

  // 1. Fetch Customer 360 details
  const { data: customer, isLoading: isCustomerLoading, refetch: refetchCustomer } = useQuery({
    queryKey: ['customer-detail', id],
    queryFn: () => crmService.getCustomer(id!),
    enabled: !!id,
  });

  // 2. Fetch Customer Timeline
  const { data: timeline, isLoading: isTimelineLoading, refetch: refetchTimeline } = useQuery({
    queryKey: ['customer-timeline', id],
    queryFn: () => crmService.getCustomerTimeline(id!),
    enabled: !!id,
  });

  // 3. Fetch Customer Contacts
  const { data: contacts, isLoading: isContactsLoading, refetch: refetchContacts } = useQuery({
    queryKey: ['customer-contacts', id],
    queryFn: () => crmService.getContactsByCustomer(id!),
    enabled: !!id,
  });

  if (isCustomerLoading) {
    return (
      <div className="py-20 flex justify-center">
        <Spinner size="lg" className="text-brand-400" />
      </div>
    );
  }

  if (!customer) {
    return (
      <div className="text-center py-20 space-y-4">
        <p className="text-slate-400">Customer account not found.</p>
        <Link to="/customers">
          <Button variant="outline" size="sm">
            Back to Accounts
          </Button>
        </Link>
      </div>
    );
  }

  const openLogActivity = (type: ActivityType) => {
    setLogActivityType(type);
    setLogModalOpen(true);
  };

  const handleUpdateCustomer = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setEditSuccess(false);
    setEditLoading(true);
    const formData = new FormData(e.currentTarget);

    try {
      await crmService.updateCustomer(customer.id, {
        name: formData.get('name') as string,
        industry: (formData.get('industry') as string) || undefined,
        tier: formData.get('tier') as CustomerTier,
        status: formData.get('status') as CustomerStatus,
        website: (formData.get('website') as string) || undefined,
        phone: (formData.get('phone') as string) || undefined,
        email: (formData.get('email') as string) || undefined,
        annual_revenue: parseFloat(formData.get('annual_revenue') as string) || 0,
        city: (formData.get('city') as string) || undefined,
      });
      setEditSuccess(true);
      refetchCustomer();
    } catch (err) {
      alert('Failed to update customer account.');
    } finally {
      setEditLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Back Link */}
      <Link
        to="/customers"
        className="inline-flex items-center gap-2 text-xs text-slate-400 hover:text-slate-200 transition"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Back to Accounts</span>
      </Link>

      {/* Top 360 Header Banner */}
      <div className="glass-card rounded-2xl p-6 border border-slate-800 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-brand-600/30 to-cyan-500/20 border border-brand-500/30 flex items-center justify-center text-brand-400 shrink-0 shadow-lg">
              <Building2 className="w-7 h-7" />
            </div>
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-2xl font-bold text-white tracking-tight">{customer.name}</h1>
                <Badge variant={customer.status === 'VIP' ? 'purple' : 'success'} size="md">
                  {customer.status}
                </Badge>
                <Badge variant="info" size="md">
                  {customer.tier}
                </Badge>
              </div>
              <p className="text-xs text-slate-400 mt-1 flex items-center gap-4">
                <span>{customer.industry || 'General Business'}</span>
                {customer.website && (
                  <a
                    href={customer.website}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1 text-brand-400 hover:underline"
                  >
                    <Globe className="w-3.5 h-3.5" />
                    {customer.website.replace('https://', '')}
                  </a>
                )}
                <span>{customer.city || 'United States'}</span>
              </p>
            </div>
          </div>

          {/* Health & Churn Risk Gauges */}
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-800 text-center min-w-[110px]">
              <div className="flex items-center justify-center gap-1 text-[11px] text-slate-400">
                <HeartPulse className="w-3.5 h-3.5 text-emerald-400" />
                <span>Health Score</span>
              </div>
              <p className="text-lg font-bold text-emerald-400 mt-0.5">{customer.health_score}%</p>
            </div>

            <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-800 text-center min-w-[110px]">
              <div className="flex items-center justify-center gap-1 text-[11px] text-slate-400">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                <span>Churn Risk</span>
              </div>
              <p className="text-lg font-bold text-amber-400 mt-0.5">{customer.churn_risk_score}%</p>
            </div>

            <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-800 text-center min-w-[120px]">
              <div className="flex items-center justify-center gap-1 text-[11px] text-slate-400">
                <DollarSign className="w-3.5 h-3.5 text-cyan-400" />
                <span>Annual Rev</span>
              </div>
              <p className="text-lg font-bold text-white mt-0.5">
                ${(customer.annual_revenue / 1000).toLocaleString()}k
              </p>
            </div>
          </div>
        </div>

        {/* Quick Action Touchpoint Buttons */}
        <div className="pt-4 border-t border-slate-800/80 flex flex-wrap items-center gap-2">
          <Button
            variant="primary"
            size="sm"
            leftIcon={<PhoneCall className="w-3.5 h-3.5" />}
            onClick={() => openLogActivity('CALL')}
          >
            Log Call
          </Button>

          <Button
            variant="outline"
            size="sm"
            leftIcon={<Users className="w-3.5 h-3.5 text-cyan-400" />}
            onClick={() => openLogActivity('MEETING')}
          >
            Schedule Meeting
          </Button>

          <Button
            variant="outline"
            size="sm"
            leftIcon={<Mail className="w-3.5 h-3.5 text-blue-400" />}
            onClick={() => openLogActivity('EMAIL')}
          >
            Log Email
          </Button>

          <Button
            variant="outline"
            size="sm"
            leftIcon={<FileText className="w-3.5 h-3.5 text-amber-400" />}
            onClick={() => openLogActivity('NOTE')}
          >
            Add Note
          </Button>

          <Button
            variant="outline"
            size="sm"
            leftIcon={<Sparkles className="w-3.5 h-3.5 text-purple-400" />}
            onClick={() => openLogActivity('DEMO')}
          >
            Log Demo
          </Button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex border-b border-slate-800 space-x-2 text-xs font-medium">
        <button
          onClick={() => setActiveTab('timeline')}
          className={`flex items-center gap-2 px-4 py-2.5 border-b-2 transition ${
            activeTab === 'timeline'
              ? 'border-brand-500 text-brand-400 font-semibold'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <ActivityIcon className="w-4 h-4" />
          Activity Stream Timeline ({timeline?.length || 0})
        </button>

        <button
          onClick={() => setActiveTab('contacts')}
          className={`flex items-center gap-2 px-4 py-2.5 border-b-2 transition ${
            activeTab === 'contacts'
              ? 'border-brand-500 text-brand-400 font-semibold'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Users className="w-4 h-4" />
          Associated Contacts ({contacts?.length || 0})
        </button>

        <button
          onClick={() => setActiveTab('profile')}
          className={`flex items-center gap-2 px-4 py-2.5 border-b-2 transition ${
            activeTab === 'profile'
              ? 'border-brand-500 text-brand-400 font-semibold'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Building2 className="w-4 h-4" />
          Account Profile & Details
        </button>
      </div>

      {/* Tab 1: Chronological Activity Stream */}
      {activeTab === 'timeline' && (
        <Card className="glass-card">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-base">Chronological Touchpoint Stream</CardTitle>
                <CardDescription>All interaction touchpoints, calls, emails, and meetings with {customer.name}</CardDescription>
              </div>
              <Button
                variant="primary"
                size="sm"
                leftIcon={<Plus className="w-3.5 h-3.5" />}
                onClick={() => openLogActivity('CALL')}
              >
                Log Interaction
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {isTimelineLoading ? (
              <div className="py-10 flex justify-center">
                <Spinner size="md" className="text-brand-400" />
              </div>
            ) : !timeline || timeline.length === 0 ? (
              <div className="text-center py-10 text-slate-400 text-xs space-y-2">
                <ActivityIcon className="w-8 h-8 mx-auto text-slate-600" />
                <p>No interactions logged yet for this customer.</p>
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-2"
                  onClick={() => openLogActivity('CALL')}
                >
                  Log First Call / Touchpoint
                </Button>
              </div>
            ) : (
              <div className="relative pl-6 space-y-6 before:absolute before:left-2.5 before:top-3 before:bottom-3 before:w-0.5 before:bg-slate-800">
                {timeline.map((act) => (
                  <div key={act.id} className="relative group">
                    <div className="absolute -left-6 top-1.5 w-5 h-5 rounded-full bg-slate-900 border-2 border-slate-700 flex items-center justify-center group-hover:border-brand-500 transition">
                      <div className="w-1.5 h-1.5 rounded-full bg-brand-400" />
                    </div>

                    <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800/80 hover:border-slate-700 transition space-y-2">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <h4 className="text-xs font-semibold text-slate-100">{act.title}</h4>
                          <p className="text-[11px] text-slate-400">
                            By{' '}
                            <span className="text-slate-300 font-medium">
                              {act.performed_by?.full_name || 'Team Member'}
                            </span>{' '}
                            • {new Date(act.performed_at).toLocaleString()}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          {act.duration_minutes ? (
                            <span className="text-[10px] text-slate-400 font-mono">
                              {act.duration_minutes}m
                            </span>
                          ) : null}
                          <Badge variant="default" size="sm">
                            {act.activity_type}
                          </Badge>
                        </div>
                      </div>

                      {act.description && (
                        <p className="text-xs text-slate-300 bg-slate-900/40 p-2.5 rounded-lg border border-slate-800/50">
                          {act.description}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Tab 2: Associated Contacts */}
      {activeTab === 'contacts' && (
        <Card className="glass-card">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-base">Company Contacts</CardTitle>
                <CardDescription>Decision makers and points of contact at {customer.name}</CardDescription>
              </div>
              <Button
                variant="primary"
                size="sm"
                leftIcon={<UserPlus className="w-3.5 h-3.5" />}
                onClick={() => setAddContactModalOpen(true)}
              >
                Add Contact
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {isContactsLoading ? (
              <div className="py-10 flex justify-center">
                <Spinner size="md" className="text-brand-400" />
              </div>
            ) : !contacts || contacts.length === 0 ? (
              <div className="text-center py-10 text-slate-400 text-xs space-y-2">
                <Users className="w-8 h-8 mx-auto text-slate-600" />
                <p>No contacts linked to this account yet.</p>
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-2"
                  onClick={() => setAddContactModalOpen(true)}
                >
                  Add Primary Contact
                </Button>
              </div>
            ) : (
              <Table>
                <TableHead>
                  <TableRow>
                    <TableHeaderCell>Contact</TableHeaderCell>
                    <TableHeaderCell>Job Title</TableHeaderCell>
                    <TableHeaderCell>Flags</TableHeaderCell>
                    <TableHeaderCell className="text-right">Actions</TableHeaderCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {contacts.map((c) => (
                    <TableRow key={c.id}>
                      <TableCell>
                        <p className="text-xs font-semibold text-slate-200">{c.full_name}</p>
                        <p className="text-[11px] text-slate-400">{c.email}</p>
                      </TableCell>
                      <TableCell className="text-xs text-slate-300">{c.job_title || 'N/A'}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1.5">
                          {c.is_primary && <Badge variant="info" size="sm">Primary</Badge>}
                          {c.is_decision_maker && <Badge variant="purple" size="sm">Decision Maker</Badge>}
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="ghost"
                          size="sm"
                          leftIcon={<PhoneCall className="w-3 h-3 text-emerald-400" />}
                          onClick={() => openLogActivity('CALL')}
                        >
                          Touchpoint
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      )}

      {/* Tab 3: Account Profile & Editable Details */}
      {activeTab === 'profile' && (
        <Card className="glass-card">
          <CardHeader>
            <CardTitle className="text-base">Account Configuration & Profile</CardTitle>
            <CardDescription>Update customer metadata, annual revenue, and segmentation</CardDescription>
          </CardHeader>
          <CardContent>
            {editSuccess && (
              <div className="mb-4 rounded-lg bg-emerald-500/10 border border-emerald-500/30 p-3 flex items-center gap-2.5 text-xs text-emerald-300">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                Customer account details updated successfully.
              </div>
            )}

            <form onSubmit={handleUpdateCustomer} className="space-y-4 max-w-xl">
              <Input
                label="Company Name"
                name="name"
                defaultValue={customer.name}
                required
              />

              <div className="grid grid-cols-2 gap-3">
                <Input
                  label="Industry"
                  name="industry"
                  defaultValue={customer.industry || ''}
                />
                <Input
                  label="City / Location"
                  name="city"
                  defaultValue={customer.city || ''}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-slate-300">Account Tier</label>
                  <select
                    name="tier"
                    defaultValue={customer.tier}
                    className="block w-full rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-xs text-slate-100 focus:border-brand-500 focus:outline-none"
                  >
                    <option value="TIER_1">Tier 1</option>
                    <option value="TIER_2">Tier 2</option>
                    <option value="TIER_3">Tier 3</option>
                    <option value="ENTERPRISE">Enterprise</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-slate-300">Status</label>
                  <select
                    name="status"
                    defaultValue={customer.status}
                    className="block w-full rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-xs text-slate-100 focus:border-brand-500 focus:outline-none"
                  >
                    <option value="LEAD">Lead</option>
                    <option value="PROSPECT">Prospect</option>
                    <option value="ACTIVE_CUSTOMER">Active Customer</option>
                    <option value="VIP">VIP</option>
                    <option value="CHURN_RISK">Churn Risk</option>
                    <option value="CHURNED">Churned</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <Input
                  label="Website"
                  name="website"
                  defaultValue={customer.website || ''}
                />
                <Input
                  label="Annual Revenue ($)"
                  name="annual_revenue"
                  type="number"
                  defaultValue={customer.annual_revenue}
                />
              </div>

              <div className="pt-3">
                <Button type="submit" variant="primary" size="sm" isLoading={editLoading}>
                  Save Changes
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Log Activity Modal */}
      <LogActivityModal
        isOpen={logModalOpen}
        onClose={() => setLogModalOpen(false)}
        onSuccess={() => {
          refetchTimeline();
          refetchCustomer();
        }}
        customerId={customer.id}
        defaultType={logActivityType}
      />

      {/* Add Contact Modal */}
      <CreateContactModal
        isOpen={addContactModalOpen}
        onClose={() => setAddContactModalOpen(false)}
        onSuccess={() => {
          refetchContacts();
          refetchCustomer();
        }}
        defaultCustomerId={customer.id}
      />
    </div>
  );
};
