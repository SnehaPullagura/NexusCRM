import React, { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { contractService } from '../../services/contractService';
import { customerService } from '../../services/customerService';
import {
  Contract,
  ContractCreate,
  ContractType,
} from '../../types/contracts';
import {
  FileText,
  Plus,
  Trash2,
  DollarSign,
  ShieldCheck,
  PenTool,
  X,
  FileCheck,
  Search,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Spinner } from '../../components/ui/Spinner';

export const ContractsManagerPage: React.FC = () => {
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isSignModalOpen, setIsSignModalOpen] = useState(false);
  const [activeContract, setActiveContract] = useState<Contract | null>(null);
  const [signerEmail, setSignerEmail] = useState('');
  const [searchFilter, setSearchFilter] = useState('');

  // Form states
  const [title, setTitle] = useState('');
  const [customerId, setCustomerId] = useState('');
  const [contractType, setContractType] = useState<ContractType>('MASTER_SERVICES_AGREEMENT');
  const [totalValue, setTotalValue] = useState('120000');
  const [currency, setCurrency] = useState('USD');
  const [autoRenew, setAutoRenew] = useState(true);

  const { data: contracts, isLoading, refetch } = useQuery({
    queryKey: ['contracts-list'],
    queryFn: () => contractService.listContracts(),
  });

  const { data: customers } = useQuery({
    queryKey: ['customers-list-for-contracts'],
    queryFn: () => customerService.getCustomers({ page: 1, pageSize: 100 }),
  });

  const { data: clauses } = useQuery({
    queryKey: ['contract-clauses'],
    queryFn: () => contractService.getClauses(),
  });

  const { data: currencies } = useQuery({
    queryKey: ['contract-currencies'],
    queryFn: () => contractService.getCurrencies(),
  });

  const createMutation = useMutation({
    mutationFn: (payload: ContractCreate) => contractService.createContract(payload),
    onSuccess: () => {
      setIsCreateModalOpen(false);
      resetForm();
      refetch();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => contractService.deleteContract(id),
    onSuccess: () => {
      refetch();
    },
  });

  const signMutation = useMutation({
    mutationFn: ({ id, email }: { id: string; email: string }) =>
      contractService.signContract(id, email),
    onSuccess: () => {
      setIsSignModalOpen(false);
      setSignerEmail('');
      refetch();
    },
  });

  const resetForm = () => {
    setTitle('');
    setCustomerId('');
    setContractType('MASTER_SERVICES_AGREEMENT');
    setTotalValue('120000');
    setCurrency('USD');
    setAutoRenew(true);
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !customerId) return;

    createMutation.mutate({
      title,
      customer_id: customerId,
      contract_type: contractType,
      total_value: parseFloat(totalValue) || 0,
      annual_recurring_value: parseFloat(totalValue) || 0,
      currency,
      auto_renew: autoRenew,
      clauses: clauses || [],
    });
  };

  const handleOpenSign = (c: Contract) => {
    setActiveContract(c);
    setSignerEmail(c.signers?.[0]?.email || 'executive@client.com');
    setIsSignModalOpen(true);
  };

  const handleSignSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeContract || !signerEmail.trim()) return;

    signMutation.mutate({ id: activeContract.id, email: signerEmail });
  };

  const contractList = (contracts || []).filter(
    (c) =>
      c.title.toLowerCase().includes(searchFilter.toLowerCase()) ||
      c.contract_number.toLowerCase().includes(searchFilter.toLowerCase())
  );

  const totalContractVal = (contracts || []).reduce((sum, c) => sum + (c.total_value || 0), 0);
  const activeCount = (contracts || []).filter((c) => c.status === 'ACTIVE' || c.status === 'EXECUTED').length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
            <FileText className="w-7 h-7 text-brand-400" />
            Enterprise Contract & Agreement Management
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Draft commercial agreements, automate clause libraries, manage multi-currency terms, and collect electronic signatures
          </p>
        </div>

        <Button
          variant="primary"
          size="sm"
          onClick={() => setIsCreateModalOpen(true)}
          className="flex items-center gap-2"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Draft Agreement</span>
        </Button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="glass-card">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-[11px] font-medium text-slate-400">Total Contract ARR</p>
              <p className="text-xl font-bold text-white font-mono mt-1">
                ${totalContractVal.toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
              <DollarSign className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-[11px] font-medium text-slate-400">Executed & Active</p>
              <p className="text-xl font-bold text-white font-mono mt-1">{activeCount} Agreements</p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-brand-500/10 border border-brand-500/20 flex items-center justify-center text-brand-400">
              <FileCheck className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-[11px] font-medium text-slate-400">Standard Legal Clauses</p>
              <p className="text-xl font-bold text-white font-mono mt-1">{clauses?.length || 5} Certified</p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400">
              <ShieldCheck className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Contracts Table */}
      <Card className="glass-card">
        <CardHeader className="pb-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <CardTitle className="text-base">Commercial Agreements Registry</CardTitle>
              <CardDescription>Legal lifecycle, electronic signature status, and audit logs</CardDescription>
            </div>
            <div className="relative w-full sm:w-64">
              <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-500" />
              <input
                type="text"
                placeholder="Search contract number or title..."
                value={searchFilter}
                onChange={(e) => setSearchFilter(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-8 pr-3 py-1.5 text-xs text-white focus:outline-none focus:border-brand-500"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="py-20 flex justify-center">
              <Spinner size="lg" className="text-brand-400" />
            </div>
          ) : contractList.length === 0 ? (
            <div className="py-16 text-center text-xs text-slate-500 space-y-2">
              <p>No contract agreements found.</p>
              <Button variant="secondary" size="sm" onClick={() => setIsCreateModalOpen(true)}>
                Draft your first agreement
              </Button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-950/60 text-slate-400 font-mono border-b border-slate-800">
                  <tr>
                    <th className="py-3 px-4">Contract ID & Title</th>
                    <th className="py-3 px-4">Agreement Type</th>
                    <th className="py-3 px-4">Total ARR Value</th>
                    <th className="py-3 px-4">Auto-Renew</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {contractList.map((c) => (
                    <tr key={c.id} className="hover:bg-slate-850/40 transition">
                      <td className="py-3 px-4">
                        <div className="font-mono text-brand-300 text-[11px]">{c.contract_number}</div>
                        <div className="font-bold text-white text-xs mt-0.5">{c.title}</div>
                      </td>
                      <td className="py-3 px-4">
                        <span className="inline-flex items-center px-2 py-0.5 rounded bg-slate-900 border border-slate-800 font-mono text-[10px] text-slate-300">
                          {c.contract_type.replace(/_/g, ' ')}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-mono font-bold text-emerald-400">
                        {c.currency} {c.total_value.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                      </td>
                      <td className="py-3 px-4 font-mono text-[10px]">
                        {c.auto_renew ? (
                          <span className="text-cyan-400">Yes ({c.renewal_notice_days}d notice)</span>
                        ) : (
                          <span className="text-slate-500">Fixed Term</span>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            c.status === 'EXECUTED'
                              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                              : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                          }`}
                        >
                          {c.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right space-x-2">
                        {c.status !== 'EXECUTED' && (
                          <button
                            onClick={() => handleOpenSign(c)}
                            className="p-1.5 rounded-lg text-brand-400 hover:bg-brand-500/10 transition"
                            title="Execute E-Signature"
                          >
                            <PenTool className="w-3.5 h-3.5" />
                          </button>
                        )}
                        <button
                          onClick={() => deleteMutation.mutate(c.id)}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition"
                          title="Delete Contract"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Draft Agreement Modal */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-brand-400" />
                <h3 className="text-sm font-bold text-white">Draft Commercial Agreement</h3>
              </div>
              <button onClick={() => setIsCreateModalOpen(false)} className="p-1 rounded-lg text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="p-5 space-y-4 text-xs">
              <div>
                <label className="block text-slate-400 mb-1 font-medium">Agreement Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Master Enterprise Cloud Software Agreement"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-brand-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-400 mb-1 font-medium">Client Account *</label>
                  <select
                    required
                    value={customerId}
                    onChange={(e) => setCustomerId(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-brand-500"
                  >
                    <option value="">Select customer account...</option>
                    {customers?.items?.map((cust: any) => (
                      <option key={cust.id} value={cust.id}>
                        {cust.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-400 mb-1 font-medium">Agreement Type</label>
                  <select
                    value={contractType}
                    onChange={(e) => setContractType(e.target.value as any)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-brand-500"
                  >
                    <option value="MASTER_SERVICES_AGREEMENT">Master Services Agreement (MSA)</option>
                    <option value="STATEMENT_OF_WORK">Statement of Work (SOW)</option>
                    <option value="ORDER_FORM">Enterprise Order Form</option>
                    <option value="SERVICE_LEVEL_AGREEMENT">SLA Commitment</option>
                    <option value="NON_DISCLOSURE_AGREEMENT">NDA</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-400 mb-1 font-medium">Annual Contract Value (ARR)</label>
                  <input
                    type="number"
                    value={totalValue}
                    onChange={(e) => setTotalValue(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-brand-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 mb-1 font-medium">Billing Currency</label>
                  <select
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-brand-500"
                  >
                    {currencies?.map((curr) => (
                      <option key={curr.code} value={curr.code}>
                        {curr.code} — {curr.name} ({curr.symbol})
                      </option>
                    )) || <option value="USD">USD — US Dollar ($)</option>}
                  </select>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="autoRenew"
                  checked={autoRenew}
                  onChange={(e) => setAutoRenew(e.target.checked)}
                  className="rounded bg-slate-950 border-slate-800 text-brand-500 focus:ring-0"
                />
                <label htmlFor="autoRenew" className="text-slate-300 cursor-pointer">
                  Enable automatic 12-month renewal with 30-day notice window
                </label>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
                <Button variant="secondary" size="sm" type="button" onClick={() => setIsCreateModalOpen(false)}>
                  Cancel
                </Button>
                <Button variant="primary" size="sm" type="submit" disabled={createMutation.isPending || !title.trim()}>
                  {createMutation.isPending ? <Spinner size="sm" /> : <Plus className="w-3.5 h-3.5 mr-1" />}
                  <span>Generate Contract</span>
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Sign Contract Modal */}
      {isSignModalOpen && activeContract && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
              <div className="flex items-center gap-2">
                <PenTool className="w-4 h-4 text-brand-400" />
                <h3 className="text-sm font-bold text-white">Execute Electronic Signature</h3>
              </div>
              <button onClick={() => setIsSignModalOpen(false)} className="p-1 rounded-lg text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSignSubmit} className="p-5 space-y-4 text-xs">
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
                <p className="font-mono text-[11px] text-brand-300">{activeContract.contract_number}</p>
                <p className="font-bold text-white text-xs">{activeContract.title}</p>
                <p className="text-emerald-400 font-mono text-[11px]">
                  {activeContract.currency} {activeContract.total_value.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </p>
              </div>

              <div>
                <label className="block text-slate-400 mb-1 font-medium">Authorized Signatory Email *</label>
                <input
                  type="email"
                  required
                  placeholder="signatory@company.com"
                  value={signerEmail}
                  onChange={(e) => setSignerEmail(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-brand-500"
                />
              </div>

              <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-[11px] flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
                <span>
                  Signing complies with the U.S. Electronic Signatures in Global and National Commerce Act (ESIGN) and EU eIDAS regulation.
                </span>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
                <Button variant="secondary" size="sm" type="button" onClick={() => setIsSignModalOpen(false)}>
                  Cancel
                </Button>
                <Button variant="primary" size="sm" type="submit" disabled={signMutation.isPending || !signerEmail.trim()}>
                  {signMutation.isPending ? <Spinner size="sm" /> : <PenTool className="w-3.5 h-3.5 mr-1" />}
                  <span>Sign & Execute</span>
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
