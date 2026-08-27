import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { crmService } from '../../services/crmService';
import { CustomerStatus, CustomerTier } from '../../types/crm';
import {
  Building2,
  Plus,
  Search,
  DollarSign,
  HeartPulse,
  TrendingUp,
  ArrowRight,
  PhoneCall,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Table, TableBody, TableCell, TableHead, TableHeaderCell, TableRow } from '../../components/ui/Table';
import { Spinner } from '../../components/ui/Spinner';
import { CreateCustomerModal } from './CreateCustomerModal';
import { LogActivityModal } from '../activities/LogActivityModal';

export const CustomerListPage: React.FC = () => {
  const [search, setSearch] = useState('');
  const [tierFilter, setTierFilter] = useState<CustomerTier | 'ALL'>('ALL');
  const [statusFilter, setStatusFilter] = useState<CustomerStatus | 'ALL'>('ALL');
  const [createModalOpen, setCreateModalOpen] = useState(false);

  // Quick activity log modal
  const [logModalOpen, setLogModalOpen] = useState(false);
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);

  // 1. Fetch KPI Stats
  const { data: statsData } = useQuery({
    queryKey: ['customer-stats'],
    queryFn: () => crmService.getCustomerStats(),
  });

  // 2. Fetch Customers List
  const { data: customersData, isLoading, refetch } = useQuery({
    queryKey: ['customers-list', search, tierFilter, statusFilter],
    queryFn: () =>
      crmService.listCustomers({
        page: 1,
        page_size: 50,
        search: search || undefined,
        tier: tierFilter === 'ALL' ? undefined : tierFilter,
        status: statusFilter === 'ALL' ? undefined : statusFilter,
      }),
  });

  const customers = customersData?.data || [];
  const stats = statsData;

  const getStatusBadge = (status: CustomerStatus) => {
    switch (status) {
      case 'VIP':
        return <Badge variant="purple" size="sm">VIP</Badge>;
      case 'ACTIVE_CUSTOMER':
        return <Badge variant="success" size="sm">Active</Badge>;
      case 'PROSPECT':
        return <Badge variant="info" size="sm">Prospect</Badge>;
      case 'LEAD':
        return <Badge variant="default" size="sm">Lead</Badge>;
      case 'CHURN_RISK':
        return <Badge variant="warning" size="sm">Churn Risk</Badge>;
      case 'CHURNED':
        return <Badge variant="danger" size="sm">Churned</Badge>;
      default:
        return <Badge variant="default" size="sm">{status}</Badge>;
    }
  };

  const getHealthBadge = (score: number) => {
    if (score >= 80) {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
          <HeartPulse className="w-3 h-3 text-emerald-400" />
          {score}%
        </span>
      );
    }
    if (score >= 50) {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-amber-500/15 text-amber-400 border border-amber-500/30">
          <HeartPulse className="w-3 h-3 text-amber-400" />
          {score}%
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-rose-500/15 text-rose-400 border border-rose-500/30">
        <HeartPulse className="w-3 h-3 text-rose-400" />
        {score}%
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
            <Building2 className="w-6 h-6 text-brand-400" />
            Customer Account Directory
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Enterprise accounts, health scoring, revenue tracking, and Customer 360 intelligence
          </p>
        </div>
        <Button
          variant="primary"
          size="sm"
          leftIcon={<Plus className="w-3.5 h-3.5" />}
          onClick={() => setCreateModalOpen(true)}
        >
          New Customer Account
        </Button>
      </div>

      {/* KPI Stats Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="glass-card">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-400 font-medium">Total Accounts</p>
              <p className="text-xl font-bold text-white mt-0.5">{stats?.total_customers || 0}</p>
            </div>
            <div className="p-2.5 rounded-xl bg-brand-500/10 border border-brand-500/20 text-brand-400">
              <Building2 className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-400 font-medium">Active Customers</p>
              <p className="text-xl font-bold text-emerald-400 mt-0.5">{stats?.active_customers || 0}</p>
            </div>
            <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
              <TrendingUp className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-400 font-medium">Total Annual Revenue</p>
              <p className="text-xl font-bold text-white mt-0.5">
                ${((stats?.total_annual_revenue || 0) / 1000).toLocaleString()}k
              </p>
            </div>
            <div className="p-2.5 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
              <DollarSign className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-400 font-medium">Avg Health Score</p>
              <p className="text-xl font-bold text-cyan-400 mt-0.5">
                {stats?.average_health_score ? `${stats.average_health_score}%` : '75.0%'}
              </p>
            </div>
            <div className="p-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400">
              <HeartPulse className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-slate-900/60 p-3 rounded-xl border border-slate-800">
        <div className="relative w-full sm:w-80">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search accounts by name, industry, city..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-brand-500"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto overflow-x-auto">
          <select
            value={tierFilter}
            onChange={(e) => setTierFilter(e.target.value as any)}
            className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-300 focus:border-brand-500 focus:outline-none"
          >
            <option value="ALL">All Tiers</option>
            <option value="ENTERPRISE">Enterprise</option>
            <option value="TIER_1">Tier 1</option>
            <option value="TIER_2">Tier 2</option>
            <option value="TIER_3">Tier 3</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as any)}
            className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-300 focus:border-brand-500 focus:outline-none"
          >
            <option value="ALL">All Statuses</option>
            <option value="ACTIVE_CUSTOMER">Active Customer</option>
            <option value="VIP">VIP</option>
            <option value="PROSPECT">Prospect</option>
            <option value="LEAD">Lead</option>
            <option value="CHURN_RISK">Churn Risk</option>
          </select>
        </div>
      </div>

      {/* Customers Table */}
      <Card className="glass-card">
        <CardHeader>
          <CardTitle className="text-base">
            Accounts ({customersData?.meta?.total_items || customers.length})
          </CardTitle>
          <CardDescription>Directory of business accounts and customer relationships</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="py-12 flex justify-center">
              <Spinner size="lg" className="text-brand-400" />
            </div>
          ) : customers.length === 0 ? (
            <div className="text-center py-12 text-slate-400 text-xs space-y-2">
              <Building2 className="w-8 h-8 mx-auto text-slate-600" />
              <p>No customer accounts found matching your filter criteria.</p>
              <Button
                variant="outline"
                size="sm"
                className="mt-2"
                onClick={() => setCreateModalOpen(true)}
              >
                Create First Customer Account
              </Button>
            </div>
          ) : (
            <Table>
              <TableHead>
                <TableRow>
                  <TableHeaderCell>Account Name</TableHeaderCell>
                  <TableHeaderCell>Status</TableHeaderCell>
                  <TableHeaderCell>Tier</TableHeaderCell>
                  <TableHeaderCell>Annual Revenue</TableHeaderCell>
                  <TableHeaderCell>Health Score</TableHeaderCell>
                  <TableHeaderCell className="text-right">Actions</TableHeaderCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {customers.map((customer) => (
                  <TableRow key={customer.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center font-bold text-xs text-brand-400">
                          <Building2 className="w-4 h-4" />
                        </div>
                        <div>
                          <Link
                            to={`/customers/${customer.id}`}
                            className="text-xs font-semibold text-slate-100 hover:text-brand-400 transition"
                          >
                            {customer.name}
                          </Link>
                          <p className="text-[11px] text-slate-400">
                            {customer.industry || 'General Business'} • {customer.city || 'US'}
                          </p>
                        </div>
                      </div>
                    </TableCell>

                    <TableCell>{getStatusBadge(customer.status)}</TableCell>

                    <TableCell>
                      <span className="text-xs text-slate-300 font-mono">{customer.tier}</span>
                    </TableCell>

                    <TableCell className="text-xs text-slate-200 font-semibold font-mono">
                      ${customer.annual_revenue.toLocaleString()}
                    </TableCell>

                    <TableCell>{getHealthBadge(customer.health_score)}</TableCell>

                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          leftIcon={<PhoneCall className="w-3 h-3 text-emerald-400" />}
                          onClick={() => {
                            setSelectedCustomerId(customer.id);
                            setLogModalOpen(true);
                          }}
                        >
                          Touchpoint
                        </Button>
                        <Link to={`/customers/${customer.id}`}>
                          <Button variant="outline" size="sm" rightIcon={<ArrowRight className="w-3 h-3" />}>
                            360 View
                          </Button>
                        </Link>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Create Customer Modal */}
      <CreateCustomerModal
        isOpen={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        onSuccess={() => {
          refetch();
        }}
      />

      {/* Log Activity Modal */}
      {selectedCustomerId && (
        <LogActivityModal
          isOpen={logModalOpen}
          onClose={() => {
            setLogModalOpen(false);
            setSelectedCustomerId(null);
          }}
          onSuccess={() => refetch()}
          customerId={selectedCustomerId}
        />
      )}
    </div>
  );
};
