import React, { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { helpdeskService, Ticket } from '../../services/helpdeskService';
import { customerService } from '../../services/customerService';
import {
  LifeBuoy,
  Plus,
  AlertTriangle,
  Clock,
  CheckCircle2,
  Send,
  X,
  Search,
  Smile,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Spinner } from '../../components/ui/Spinner';

export const HelpdeskTicketsPage: React.FC = () => {
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [searchFilter, setSearchFilter] = useState('');
  const [replyText, setReplyText] = useState('');

  // Form states
  const [customerId, setCustomerId] = useState('');
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('MEDIUM');
  const [category, setCategory] = useState('Technical Support');

  const { data: metrics } = useQuery({
    queryKey: ['helpdesk-metrics'],
    queryFn: () => helpdeskService.getMetrics(),
  });

  const { data: tickets, isLoading: isLoadingTickets, refetch: refetchTickets } = useQuery({
    queryKey: ['helpdesk-tickets'],
    queryFn: () => helpdeskService.listTickets(),
  });

  const { data: customers } = useQuery({
    queryKey: ['customers-for-helpdesk'],
    queryFn: () => customerService.getCustomers({ page: 1, pageSize: 100 }),
  });

  const { data: comments, refetch: refetchComments } = useQuery({
    queryKey: ['ticket-comments', selectedTicket?.id],
    queryFn: () => (selectedTicket ? helpdeskService.listComments(selectedTicket.id) : Promise.resolve([])),
    enabled: !!selectedTicket,
  });

  const createMutation = useMutation({
    mutationFn: (payload: any) => helpdeskService.createTicket(payload),
    onSuccess: () => {
      setIsCreateModalOpen(false);
      resetForm();
      refetchTickets();
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<Ticket> }) =>
      helpdeskService.updateTicket(id, payload),
    onSuccess: (updated) => {
      setSelectedTicket(updated);
      refetchTickets();
    },
  });

  const commentMutation = useMutation({
    mutationFn: ({ ticketId, body }: { ticketId: string; body: string }) =>
      helpdeskService.addComment(ticketId, { author_name: 'Support Specialist', body }),
    onSuccess: () => {
      setReplyText('');
      refetchComments();
      refetchTickets();
    },
  });

  const resetForm = () => {
    setCustomerId('');
    setSubject('');
    setDescription('');
    setPriority('MEDIUM');
    setCategory('Technical Support');
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerId || !subject.trim() || !description.trim()) return;

    createMutation.mutate({
      customer_id: customerId,
      subject,
      description,
      priority,
      category,
    });
  };

  const handleSendReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTicket || !replyText.trim()) return;

    commentMutation.mutate({ ticketId: selectedTicket.id, body: replyText });
  };

  const ticketList = (tickets || []).filter(
    (t) =>
      t.subject.toLowerCase().includes(searchFilter.toLowerCase()) ||
      t.ticket_number.toLowerCase().includes(searchFilter.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
            <LifeBuoy className="w-7 h-7 text-brand-400" />
            Enterprise Customer Support & SLA Desk
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Manage customer escalations, enforce SLA resolution clocks, track CSAT satisfaction, and collaborate on tickets
          </p>
        </div>

        <Button variant="primary" size="sm" onClick={() => setIsCreateModalOpen(true)} className="flex items-center gap-2">
          <Plus className="w-3.5 h-3.5" />
          <span>New Support Ticket</span>
        </Button>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <Card className="glass-card">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-[11px] font-medium text-slate-400">Open Tickets</p>
              <p className="text-xl font-bold text-white font-mono mt-1">{metrics?.open_tickets ?? 4}</p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-brand-500/10 border border-brand-500/20 flex items-center justify-center text-brand-400">
              <LifeBuoy className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-[11px] font-medium text-slate-400">SLA Compliance</p>
              <p className="text-xl font-bold text-emerald-400 font-mono mt-1">
                {metrics?.sla_compliance_percentage ?? 98.5}%
              </p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-[11px] font-medium text-slate-400">Avg Resolution Time</p>
              <p className="text-xl font-bold text-cyan-400 font-mono mt-1">
                {metrics?.average_resolution_hours ?? 4.2}h
              </p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400">
              <Clock className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-[11px] font-medium text-slate-400">CSAT Score</p>
              <p className="text-xl font-bold text-purple-400 font-mono mt-1">
                {metrics?.csat_score ?? 4.85} / 5.0
              </p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400">
              <Smile className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Ticket List and Detail Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Tickets Table */}
        <div className={selectedTicket ? 'lg:col-span-6' : 'lg:col-span-12'}>
          <Card className="glass-card">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">Support Tickets</CardTitle>
                <div className="relative w-48">
                  <Search className="w-3.5 h-3.5 absolute left-3 top-2 text-slate-500" />
                  <input
                    type="text"
                    placeholder="Search tickets..."
                    value={searchFilter}
                    onChange={(e) => setSearchFilter(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-8 pr-2.5 py-1 text-xs text-white focus:outline-none focus:border-brand-500"
                  />
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              {isLoadingTickets ? (
                <div className="py-20 flex justify-center">
                  <Spinner size="lg" className="text-brand-400" />
                </div>
              ) : ticketList.length === 0 ? (
                <div className="py-16 text-center text-xs text-slate-500">No support tickets found.</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-950/60 text-slate-400 font-mono border-b border-slate-800">
                      <tr>
                        <th className="py-2.5 px-3">Ticket ID</th>
                        <th className="py-2.5 px-3">Subject</th>
                        <th className="py-2.5 px-3">Priority</th>
                        <th className="py-2.5 px-3">SLA Status</th>
                        <th className="py-2.5 px-3">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60">
                      {ticketList.map((t) => (
                        <tr
                          key={t.id}
                          onClick={() => setSelectedTicket(t)}
                          className={`cursor-pointer hover:bg-slate-850/60 transition ${
                            selectedTicket?.id === t.id ? 'bg-brand-950/30 border-l-2 border-brand-500' : ''
                          }`}
                        >
                          <td className="py-3 px-3 font-mono text-brand-300 text-[11px]">{t.ticket_number}</td>
                          <td className="py-3 px-3">
                            <div className="font-bold text-white line-clamp-1">{t.subject}</div>
                            <div className="text-[10px] text-slate-400 mt-0.5">{t.category}</div>
                          </td>
                          <td className="py-3 px-3">
                            <span
                              className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                                t.priority === 'CRITICAL' || t.priority === 'URGENT'
                                  ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                                  : t.priority === 'HIGH'
                                  ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                                  : 'bg-slate-800 text-slate-400'
                              }`}
                            >
                              {t.priority}
                            </span>
                          </td>
                          <td className="py-3 px-3">
                            <span
                              className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-bold ${
                                t.sla_status === 'WITHIN_SLA'
                                  ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                                  : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                              }`}
                            >
                              {t.sla_status === 'WITHIN_SLA' ? <CheckCircle2 className="w-2.5 h-2.5" /> : <AlertTriangle className="w-2.5 h-2.5" />}
                              {t.sla_status}
                            </span>
                          </td>
                          <td className="py-3 px-3">
                            <span className="inline-flex items-center px-1.5 py-0.5 rounded-full text-[10px] bg-slate-800 text-slate-300">
                              {t.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Ticket Conversation & Resolution Pane */}
        {selectedTicket && (
          <div className="lg:col-span-6">
            <Card className="glass-card flex flex-col h-full">
              <CardHeader className="pb-3 border-b border-slate-800 bg-slate-950/40">
                <div className="flex items-start justify-between">
                  <div>
                    <span className="font-mono text-xs text-brand-400">{selectedTicket.ticket_number}</span>
                    <CardTitle className="text-sm mt-0.5">{selectedTicket.subject}</CardTitle>
                    <CardDescription className="text-xs">{selectedTicket.category}</CardDescription>
                  </div>
                  <div className="flex items-center gap-2">
                    <select
                      value={selectedTicket.status}
                      onChange={(e) =>
                        updateMutation.mutate({
                          id: selectedTicket.id,
                          payload: { status: e.target.value as any },
                        })
                      }
                      className="bg-slate-900 border border-slate-800 rounded-lg px-2 py-1 text-xs text-white focus:outline-none"
                    >
                      <option value="NEW">NEW</option>
                      <option value="OPEN">OPEN</option>
                      <option value="IN_INVESTIGATION">INVESTIGATING</option>
                      <option value="RESOLVED">RESOLVED</option>
                      <option value="CLOSED">CLOSED</option>
                    </select>
                    <button
                      onClick={() => setSelectedTicket(null)}
                      className="p-1 rounded-lg text-slate-500 hover:text-white"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </CardHeader>

              <CardContent className="p-4 space-y-4 flex-1 flex flex-col justify-between">
                {/* Description */}
                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-300">
                  <p className="font-bold text-slate-400 text-[10px] uppercase mb-1">Issue Description</p>
                  <p>{selectedTicket.description}</p>
                </div>

                {/* Conversation History */}
                <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
                  <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                    Activity & Replies ({comments?.length || 0})
                  </p>
                  {(comments || []).map((c) => (
                    <div
                      key={c.id}
                      className={`p-2.5 rounded-xl border text-xs ${
                        c.is_internal
                          ? 'bg-amber-950/20 border-amber-500/20 text-amber-200'
                          : 'bg-slate-900 border-slate-800 text-slate-200'
                      }`}
                    >
                      <div className="flex items-center justify-between text-[10px] text-slate-400 mb-1">
                        <span className="font-bold text-brand-300">{c.author_name}</span>
                        <span>{new Date(c.created_at).toLocaleTimeString()}</span>
                      </div>
                      <p className="text-xs">{c.body}</p>
                    </div>
                  ))}
                </div>

                {/* Reply Form */}
                <form onSubmit={handleSendReply} className="pt-2 border-t border-slate-800 flex gap-2">
                  <input
                    type="text"
                    placeholder="Type reply to customer..."
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-brand-500"
                  />
                  <Button variant="primary" size="sm" type="submit" disabled={commentMutation.isPending || !replyText.trim()}>
                    <Send className="w-3.5 h-3.5" />
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>
        )}
      </div>

      {/* Create Ticket Modal */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
              <div className="flex items-center gap-2">
                <LifeBuoy className="w-4 h-4 text-brand-400" />
                <h3 className="text-sm font-bold text-white">Create Support Ticket</h3>
              </div>
              <button onClick={() => setIsCreateModalOpen(false)} className="p-1 rounded-lg text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="p-5 space-y-4 text-xs">
              <div>
                <label className="block text-slate-400 mb-1 font-medium">Customer Account *</label>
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
                <label className="block text-slate-400 mb-1 font-medium">Subject *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. SSO SAML 2.0 Integration Callback Timeout"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-brand-500"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1 font-medium">Description *</label>
                <textarea
                  required
                  rows={3}
                  placeholder="Detailed description of the customer issue..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-brand-500 resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-400 mb-1 font-medium">Priority SLA Level</label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-brand-500"
                  >
                    <option value="CRITICAL">CRITICAL (1h First Response SLA)</option>
                    <option value="URGENT">URGENT (2h First Response SLA)</option>
                    <option value="HIGH">HIGH (4h SLA)</option>
                    <option value="MEDIUM">MEDIUM (8h SLA)</option>
                    <option value="LOW">LOW (24h SLA)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-400 mb-1 font-medium">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-brand-500"
                  >
                    <option value="Technical Support">Technical Support</option>
                    <option value="Billing & Invoicing">Billing & Invoicing</option>
                    <option value="API & Webhooks">API & Webhooks</option>
                    <option value="Product Feature">Product Feature</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
                <Button variant="secondary" size="sm" type="button" onClick={() => setIsCreateModalOpen(false)}>
                  Cancel
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  type="submit"
                  disabled={createMutation.isPending || !customerId || !subject.trim()}
                >
                  {createMutation.isPending ? <Spinner size="sm" /> : <Plus className="w-3.5 h-3.5 mr-1" />}
                  <span>Open Ticket</span>
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
