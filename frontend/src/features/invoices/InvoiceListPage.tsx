import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { financeService } from '../../services/financeService';
import { Invoice, InvoiceStatus } from '../../types/finance';
import {
  CreditCard,
  Search,
  CheckCircle2,
  AlertTriangle,
  Building2,
  DollarSign,
  Receipt,
  Clock,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Table, TableBody, TableCell, TableHead, TableHeaderCell, TableRow } from '../../components/ui/Table';
import { Spinner } from '../../components/ui/Spinner';
import { RecordPaymentModal } from './RecordPaymentModal';

export const InvoiceListPage: React.FC = () => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<InvoiceStatus | 'OVERDUE' | 'ALL'>('ALL');
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);

  // 1. Fetch Invoice Stats
  const { data: stats, refetch: refetchStats } = useQuery({
    queryKey: ['invoice-stats'],
    queryFn: () => financeService.getInvoiceStats(),
  });

  // 2. Fetch Invoices List
  const {
    data: invoicesData,
    isLoading,
    refetch: refetchInvoices,
  } = useQuery({
    queryKey: ['invoices-list', search, statusFilter],
    queryFn: () =>
      financeService.listInvoices({
        page: 1,
        page_size: 50,
        search: search || undefined,
        status:
          statusFilter === 'ALL' || statusFilter === 'OVERDUE'
            ? undefined
            : (statusFilter as InvoiceStatus),
        is_overdue_only: statusFilter === 'OVERDUE' ? true : undefined,
      }),
  });

  const invoices = invoicesData?.data || [];

  const handleOpenPayment = (inv: Invoice) => {
    setSelectedInvoice(inv);
    setPaymentModalOpen(true);
  };

  const getStatusBadge = (inv: Invoice) => {
    if (inv.status === 'PAID') {
      return <Badge variant="success" size="sm">Paid</Badge>;
    }
    if (inv.is_overdue) {
      return (
        <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-rose-500/15 text-rose-400 border border-rose-500/30">
          Overdue
        </span>
      );
    }
    if (inv.status === 'PARTIALLY_PAID') {
      return <Badge variant="warning" size="sm">Partial</Badge>;
    }
    return <Badge variant="info" size="sm">Sent</Badge>;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
            <CreditCard className="w-6 h-6 text-brand-400" />
            Invoices & Billing Ledger
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Accounts receivable, 1-click quote billing, payment recording, and automated SLA overdue detection
          </p>
        </div>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="glass-card">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-400 font-medium">Total Invoiced</p>
              <p className="text-xl font-bold text-white mt-0.5">
                ${(stats?.total_invoiced_amount || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </p>
            </div>
            <div className="p-2.5 rounded-xl bg-brand-500/10 border border-brand-500/20 text-brand-400">
              <Receipt className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-400 font-medium">Collected Cash</p>
              <p className="text-xl font-bold text-emerald-400 mt-0.5">
                ${(stats?.total_collected_amount || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </p>
            </div>
            <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-400 font-medium">Outstanding Balance</p>
              <p className="text-xl font-bold text-amber-400 mt-0.5">
                ${(stats?.total_outstanding_amount || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </p>
            </div>
            <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400">
              <Clock className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-400 font-medium">Overdue Receivables</p>
              <p className="text-xl font-bold text-rose-400 mt-0.5">
                ${(stats?.overdue_amount || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </p>
            </div>
            <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400">
              <AlertTriangle className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs & Search */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-slate-900/60 p-3 rounded-xl border border-slate-800">
        <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-lg border border-slate-800 w-full sm:w-auto overflow-x-auto">
          <button
            onClick={() => setStatusFilter('ALL')}
            className={`px-3 py-1 rounded-md text-xs font-medium transition whitespace-nowrap ${
              statusFilter === 'ALL'
                ? 'bg-slate-800 text-slate-200 border border-slate-700'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            All Invoices
          </button>
          <button
            onClick={() => setStatusFilter('SENT')}
            className={`px-3 py-1 rounded-md text-xs font-medium transition whitespace-nowrap ${
              statusFilter === 'SENT'
                ? 'bg-brand-500/20 text-brand-300 border border-brand-500/30'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Unpaid / Sent
          </button>
          <button
            onClick={() => setStatusFilter('PARTIALLY_PAID')}
            className={`px-3 py-1 rounded-md text-xs font-medium transition whitespace-nowrap ${
              statusFilter === 'PARTIALLY_PAID'
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Partially Paid
          </button>
          <button
            onClick={() => setStatusFilter('PAID')}
            className={`px-3 py-1 rounded-md text-xs font-medium transition whitespace-nowrap ${
              statusFilter === 'PAID'
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Paid in Full
          </button>
          <button
            onClick={() => setStatusFilter('OVERDUE')}
            className={`px-3 py-1 rounded-md text-xs font-medium transition whitespace-nowrap ${
              statusFilter === 'OVERDUE'
                ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30 font-semibold'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Overdue 🔥
          </button>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search invoice number, notes..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-brand-500"
          />
        </div>
      </div>

      {/* Invoices Table */}
      <Card className="glass-card">
        <CardHeader>
          <CardTitle className="text-base">
            Accounts Receivable Ledger ({invoicesData?.meta?.total_items || invoices.length})
          </CardTitle>
          <CardDescription>Customer invoices, payment statuses, and balance dues</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="py-12 flex justify-center">
              <Spinner size="lg" className="text-brand-400" />
            </div>
          ) : invoices.length === 0 ? (
            <div className="text-center py-12 text-slate-400 text-xs space-y-2">
              <Receipt className="w-8 h-8 mx-auto text-slate-600" />
              <p>No invoices matching this filter criteria.</p>
              <Link to="/quotes">
                <Button variant="outline" size="sm" className="mt-2">
                  View Accepted Quotes
                </Button>
              </Link>
            </div>
          ) : (
            <Table>
              <TableHead>
                <TableRow>
                  <TableHeaderCell>Invoice #</TableHeaderCell>
                  <TableHeaderCell>Customer Account</TableHeaderCell>
                  <TableHeaderCell>Issue Date</TableHeaderCell>
                  <TableHeaderCell>Due Date</TableHeaderCell>
                  <TableHeaderCell>Status</TableHeaderCell>
                  <TableHeaderCell className="text-right">Total Invoiced</TableHeaderCell>
                  <TableHeaderCell className="text-right">Balance Due</TableHeaderCell>
                  <TableHeaderCell className="text-right">Action</TableHeaderCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {invoices.map((inv) => (
                  <TableRow key={inv.id}>
                    <TableCell>
                      <span className="font-mono font-bold text-xs text-brand-400">
                        {inv.invoice_number}
                      </span>
                    </TableCell>

                    <TableCell>
                      {inv.customer ? (
                        <Link
                          to={`/customers/${inv.customer_id}`}
                          className="flex items-center gap-1 text-xs text-slate-200 hover:text-brand-400 hover:underline"
                        >
                          <Building2 className="w-3 h-3 text-slate-500" />
                          <span>{inv.customer.name}</span>
                        </Link>
                      ) : (
                        <span className="text-xs text-slate-500">-</span>
                      )}
                    </TableCell>

                    <TableCell className="text-xs text-slate-400 font-mono">
                      {new Date(inv.issue_date).toLocaleDateString()}
                    </TableCell>

                    <TableCell className="text-xs font-mono">
                      {inv.due_date ? (
                        <span className={inv.is_overdue ? 'text-rose-400 font-bold' : 'text-slate-300'}>
                          {new Date(inv.due_date).toLocaleDateString()}
                        </span>
                      ) : (
                        <span className="text-slate-500">Net 30</span>
                      )}
                    </TableCell>

                    <TableCell>{getStatusBadge(inv)}</TableCell>

                    <TableCell className="text-right font-mono text-xs text-slate-200">
                      ${inv.total_amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </TableCell>

                    <TableCell className="text-right font-mono font-bold text-xs text-amber-400">
                      ${inv.amount_due.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </TableCell>

                    <TableCell className="text-right">
                      {inv.amount_due > 0 ? (
                        <Button
                          variant="outline"
                          size="sm"
                          leftIcon={<DollarSign className="w-3 h-3 text-emerald-400" />}
                          onClick={() => handleOpenPayment(inv)}
                        >
                          Record Pay
                        </Button>
                      ) : (
                        <span className="text-[11px] text-emerald-400 font-medium flex items-center justify-end gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Settled
                        </span>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Record Payment Modal */}
      <RecordPaymentModal
        isOpen={paymentModalOpen}
        onClose={() => {
          setPaymentModalOpen(false);
          setSelectedInvoice(null);
        }}
        onSuccess={() => {
          refetchInvoices();
          refetchStats();
        }}
        invoice={selectedInvoice}
      />
    </div>
  );
};
