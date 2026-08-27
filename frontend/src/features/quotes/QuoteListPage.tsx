import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router-dom';
import { financeService } from '../../services/financeService';
import { QuoteStatus } from '../../types/finance';
import {
  FileText,
  Plus,
  Search,
  CheckCircle2,
  Send,
  Building2,
  DollarSign,
  Receipt,
  Clock,
  Check,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Table, TableBody, TableCell, TableHead, TableHeaderCell, TableRow } from '../../components/ui/Table';
import { Spinner } from '../../components/ui/Spinner';
import { CreateQuoteModal } from './CreateQuoteModal';

export const QuoteListPage: React.FC = () => {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<QuoteStatus | 'ALL'>('ALL');
  const [createModalOpen, setCreateModalOpen] = useState(false);

  // 1. Fetch Quote Stats
  const { data: stats, refetch: refetchStats } = useQuery({
    queryKey: ['quote-stats'],
    queryFn: () => financeService.getQuoteStats(),
  });

  // 2. Fetch Quotes List
  const {
    data: quotesData,
    isLoading,
    refetch: refetchQuotes,
  } = useQuery({
    queryKey: ['quotes-list', search, statusFilter],
    queryFn: () =>
      financeService.listQuotes({
        page: 1,
        page_size: 50,
        search: search || undefined,
        status: statusFilter === 'ALL' ? undefined : statusFilter,
      }),
  });

  const quotes = quotesData?.data || [];

  const handleUpdateStatus = async (quoteId: string, nextStatus: QuoteStatus) => {
    try {
      await financeService.updateQuoteStatus(quoteId, nextStatus);
      refetchQuotes();
      refetchStats();
    } catch (err) {
      alert('Failed to update quote status.');
    }
  };

  const handleCreateInvoiceFromQuote = async (quoteId: string) => {
    try {
      await financeService.createInvoiceFromQuote(quoteId);
      navigate('/invoices');
    } catch (err: any) {
      alert(err.response?.data?.error?.message || 'Failed to create invoice from quote.');
    }
  };

  const getStatusBadge = (status: QuoteStatus) => {
    switch (status) {
      case 'DRAFT':
        return <Badge variant="neutral" size="sm">Draft</Badge>;
      case 'SENT':
        return <Badge variant="info" size="sm">Sent</Badge>;
      case 'ACCEPTED':
        return <Badge variant="success" size="sm">Accepted</Badge>;
      case 'REJECTED':
        return <Badge variant="danger" size="sm">Rejected</Badge>;
      case 'EXPIRED':
        return <Badge variant="warning" size="sm">Expired</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
            <FileText className="w-6 h-6 text-brand-400" />
            Quotes & Pricing (CPQ)
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Multi-line item sales proposals, tiered product discounts, tax rules, and 1-click invoice conversions
          </p>
        </div>
        <Button
          variant="primary"
          size="sm"
          leftIcon={<Plus className="w-3.5 h-3.5" />}
          onClick={() => setCreateModalOpen(true)}
        >
          Create Quote
        </Button>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="glass-card">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-400 font-medium">Total Proposals</p>
              <p className="text-xl font-bold text-white mt-0.5">{stats?.total_quotes || 0}</p>
            </div>
            <div className="p-2.5 rounded-xl bg-brand-500/10 border border-brand-500/20 text-brand-400">
              <FileText className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-400 font-medium">Pending Review</p>
              <p className="text-xl font-bold text-cyan-400 mt-0.5">{stats?.sent_quotes || 0}</p>
            </div>
            <div className="p-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400">
              <Clock className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-400 font-medium">Accepted Quotes</p>
              <p className="text-xl font-bold text-emerald-400 mt-0.5">{stats?.accepted_quotes || 0}</p>
            </div>
            <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-400 font-medium">Accepted Revenue</p>
              <p className="text-xl font-bold text-emerald-400 mt-0.5">
                ${(stats?.accepted_revenue || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </p>
            </div>
            <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
              <DollarSign className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filter Tabs & Search */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-slate-900/60 p-3 rounded-xl border border-slate-800">
        <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-lg border border-slate-800 w-full sm:w-auto overflow-x-auto">
          {(['ALL', 'DRAFT', 'SENT', 'ACCEPTED', 'REJECTED'] as const).map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1 rounded-md text-xs font-medium transition whitespace-nowrap ${
                statusFilter === st
                  ? 'bg-brand-500/20 text-brand-300 border border-brand-500/30'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {st === 'ALL' ? 'All Quotes' : st}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search quote number, title..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-brand-500"
          />
        </div>
      </div>

      {/* Quotes Table */}
      <Card className="glass-card">
        <CardHeader>
          <CardTitle className="text-base">
            Proposals & Quotes Ledger ({quotesData?.meta?.total_items || quotes.length})
          </CardTitle>
          <CardDescription>Multi-line item quotes and proposal statuses</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="py-12 flex justify-center">
              <Spinner size="lg" className="text-brand-400" />
            </div>
          ) : quotes.length === 0 ? (
            <div className="text-center py-12 text-slate-400 text-xs space-y-2">
              <FileText className="w-8 h-8 mx-auto text-slate-600" />
              <p>No quotes matching this filter.</p>
              <Button
                variant="outline"
                size="sm"
                className="mt-2"
                onClick={() => setCreateModalOpen(true)}
              >
                Create First Quote
              </Button>
            </div>
          ) : (
            <Table>
              <TableHead>
                <TableRow>
                  <TableHeaderCell>Quote #</TableHeaderCell>
                  <TableHeaderCell>Proposal Title</TableHeaderCell>
                  <TableHeaderCell>Customer Account</TableHeaderCell>
                  <TableHeaderCell>Items</TableHeaderCell>
                  <TableHeaderCell>Status</TableHeaderCell>
                  <TableHeaderCell className="text-right">Total Amount</TableHeaderCell>
                  <TableHeaderCell className="text-right">Actions</TableHeaderCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {quotes.map((q) => (
                  <TableRow key={q.id}>
                    <TableCell>
                      <span className="font-mono font-bold text-xs text-brand-400">
                        {q.quote_number}
                      </span>
                    </TableCell>

                    <TableCell>
                      <p className="text-xs font-semibold text-slate-100">{q.title}</p>
                      <p className="text-[11px] text-slate-400 font-mono">
                        Subtotal: ${q.subtotal.toLocaleString(undefined, { minimumFractionDigits: 2 })} | Disc: -${q.discount_amount.toLocaleString(undefined, { minimumFractionDigits: 2 })} | Tax: +${q.tax_amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                      </p>
                    </TableCell>

                    <TableCell>
                      {q.customer ? (
                        <Link
                          to={`/customers/${q.customer_id}`}
                          className="flex items-center gap-1 text-xs text-slate-200 hover:text-brand-400 hover:underline"
                        >
                          <Building2 className="w-3 h-3 text-slate-500" />
                          <span>{q.customer.name}</span>
                        </Link>
                      ) : (
                        <span className="text-xs text-slate-500">-</span>
                      )}
                    </TableCell>

                    <TableCell>
                      <span className="text-xs text-slate-300 font-mono">
                        {q.items?.length || 0} line items
                      </span>
                    </TableCell>

                    <TableCell>{getStatusBadge(q.status)}</TableCell>

                    <TableCell className="text-right font-mono font-bold text-xs text-emerald-400">
                      ${q.total_amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </TableCell>

                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {q.status === 'DRAFT' && (
                          <button
                            onClick={() => handleUpdateStatus(q.id, 'SENT')}
                            className="p-1.5 rounded-md hover:bg-slate-800 text-slate-400 hover:text-cyan-300 transition"
                            title="Mark as Sent"
                          >
                            <Send className="w-3.5 h-3.5" />
                          </button>
                        )}
                        {q.status === 'SENT' && (
                          <button
                            onClick={() => handleUpdateStatus(q.id, 'ACCEPTED')}
                            className="p-1.5 rounded-md hover:bg-emerald-500/10 text-slate-400 hover:text-emerald-400 transition"
                            title="Mark as Accepted"
                          >
                            <Check className="w-3.5 h-3.5" />
                          </button>
                        )}
                        {q.status === 'ACCEPTED' && (
                          <button
                            onClick={() => handleCreateInvoiceFromQuote(q.id)}
                            className="flex items-center gap-1 px-2 py-1 rounded-md bg-brand-500/10 hover:bg-brand-500/20 text-brand-400 border border-brand-500/30 text-[11px] font-semibold transition"
                            title="Generate Invoice"
                          >
                            <Receipt className="w-3 h-3" />
                            <span>Invoice</span>
                          </button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Create Quote Modal */}
      <CreateQuoteModal
        isOpen={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        onSuccess={() => {
          refetchQuotes();
          refetchStats();
        }}
      />
    </div>
  );
};
