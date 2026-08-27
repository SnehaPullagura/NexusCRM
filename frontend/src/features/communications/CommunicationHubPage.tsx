import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { communicationService } from '../../services/communicationService';
import { CommunicationChannel } from '../../types/communications';
import {
  MessageSquare,
  Mail,
  Phone,
  Send,
  Inbox,
  Layers,
  FileText,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Table, TableBody, TableCell, TableHead, TableHeaderCell, TableRow } from '../../components/ui/Table';
import { Spinner } from '../../components/ui/Spinner';
import { SendMessageModal } from './SendMessageModal';

export const CommunicationHubPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'messages' | 'templates'>('messages');
  const [channelFilter, setChannelFilter] = useState<CommunicationChannel | 'ALL'>('ALL');
  const [sendModalOpen, setSendModalOpen] = useState(false);

  // 1. Fetch Stats
  const { data: stats } = useQuery({
    queryKey: ['communication-stats'],
    queryFn: () => communicationService.getStats(),
  });

  // 2. Fetch Messages
  const {
    data: messagesData,
    isLoading: isMessagesLoading,
    refetch: refetchMessages,
  } = useQuery({
    queryKey: ['communication-messages', channelFilter],
    queryFn: () =>
      communicationService.listMessages({
        page: 1,
        page_size: 50,
        channel: channelFilter === 'ALL' ? undefined : channelFilter,
      }),
  });

  // 3. Fetch Templates
  const { data: templates } = useQuery({
    queryKey: ['communication-templates'],
    queryFn: () => communicationService.listTemplates(),
  });

  const messages = messagesData?.data || [];

  const getChannelIcon = (channel: CommunicationChannel) => {
    switch (channel) {
      case 'EMAIL':
        return <Mail className="w-3.5 h-3.5 text-blue-400" />;
      case 'SMS':
        return <MessageSquare className="w-3.5 h-3.5 text-emerald-400" />;
      case 'WHATSAPP':
        return <MessageSquare className="w-3.5 h-3.5 text-green-500" />;
      case 'PHONE_CALL':
        return <Phone className="w-3.5 h-3.5 text-amber-400" />;
      default:
        return <FileText className="w-3.5 h-3.5 text-purple-400" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
            <MessageSquare className="w-6 h-6 text-brand-400" />
            Omnichannel Communication Hub
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Email, SMS, WhatsApp, and call logging with dynamic token-interpolated message templates
          </p>
        </div>
        <Button
          variant="primary"
          size="sm"
          leftIcon={<Send className="w-3.5 h-3.5" />}
          onClick={() => setSendModalOpen(true)}
        >
          Compose Message
        </Button>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="glass-card">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-400 font-medium">Total Touchpoints</p>
              <p className="text-xl font-bold text-white mt-0.5">{stats?.total_messages || 0}</p>
            </div>
            <div className="p-2.5 rounded-xl bg-brand-500/10 border border-brand-500/20 text-brand-400">
              <MessageSquare className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-400 font-medium">Emails Sent</p>
              <p className="text-xl font-bold text-blue-400 mt-0.5">{stats?.email_count || 0}</p>
            </div>
            <div className="p-2.5 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400">
              <Mail className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-400 font-medium">SMS & WhatsApp</p>
              <p className="text-xl font-bold text-emerald-400 mt-0.5">
                {(stats?.sms_count || 0) + (stats?.whatsapp_count || 0)}
              </p>
            </div>
            <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
              <MessageSquare className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-400 font-medium">Calls Logged</p>
              <p className="text-xl font-bold text-amber-400 mt-0.5">{stats?.call_count || 0}</p>
            </div>
            <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400">
              <Phone className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-800 space-x-2 text-xs font-medium">
        <button
          onClick={() => setActiveTab('messages')}
          className={`flex items-center gap-2 px-4 py-2.5 border-b-2 transition ${
            activeTab === 'messages'
              ? 'border-brand-500 text-brand-400 font-semibold'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Inbox className="w-4 h-4" />
          Message Log Stream ({messagesData?.meta?.total_items || messages.length})
        </button>

        <button
          onClick={() => setActiveTab('templates')}
          className={`flex items-center gap-2 px-4 py-2.5 border-b-2 transition ${
            activeTab === 'templates'
              ? 'border-brand-500 text-brand-400 font-semibold'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Layers className="w-4 h-4" />
          Message Template Library ({templates?.length || 0})
        </button>
      </div>

      {/* Tab 1: Message Log Stream */}
      {activeTab === 'messages' && (
        <Card className="glass-card">
          <CardHeader>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <CardTitle className="text-base">Omnichannel Communication History</CardTitle>
                <CardDescription>All sent emails, SMS texts, and recorded interactions</CardDescription>
              </div>

              <select
                value={channelFilter}
                onChange={(e) => setChannelFilter(e.target.value as any)}
                className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-300 focus:border-brand-500 focus:outline-none"
              >
                <option value="ALL">All Channels</option>
                <option value="EMAIL">Email</option>
                <option value="SMS">SMS Text</option>
                <option value="WHATSAPP">WhatsApp</option>
                <option value="PHONE_CALL">Phone Call</option>
              </select>
            </div>
          </CardHeader>
          <CardContent>
            {isMessagesLoading ? (
              <div className="py-12 flex justify-center">
                <Spinner size="lg" className="text-brand-400" />
              </div>
            ) : messages.length === 0 ? (
              <div className="text-center py-12 text-slate-400 text-xs space-y-2">
                <Inbox className="w-8 h-8 mx-auto text-slate-600" />
                <p>No messages recorded yet in this channel.</p>
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-2"
                  onClick={() => setSendModalOpen(true)}
                >
                  Send First Message
                </Button>
              </div>
            ) : (
              <Table>
                <TableHead>
                  <TableRow>
                    <TableHeaderCell>Channel</TableHeaderCell>
                    <TableHeaderCell>Recipient</TableHeaderCell>
                    <TableHeaderCell>Subject / Content</TableHeaderCell>
                    <TableHeaderCell>Status</TableHeaderCell>
                    <TableHeaderCell className="text-right">Sent Date</TableHeaderCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {messages.map((m) => (
                    <TableRow key={m.id}>
                      <TableCell>
                        <div className="flex items-center gap-1.5">
                          {getChannelIcon(m.channel)}
                          <span className="text-xs text-slate-200 font-mono">{m.channel}</span>
                        </div>
                      </TableCell>

                      <TableCell>
                        <p className="text-xs font-semibold text-slate-100">{m.recipient}</p>
                        {m.customer && (
                          <p className="text-[11px] text-slate-400">{m.customer.name}</p>
                        )}
                      </TableCell>

                      <TableCell>
                        <div>
                          {m.subject && (
                            <p className="text-xs font-semibold text-slate-200">{m.subject}</p>
                          )}
                          <p className="text-[11px] text-slate-400 line-clamp-2 mt-0.5">{m.body}</p>
                        </div>
                      </TableCell>

                      <TableCell>
                        <Badge variant="success" size="sm">
                          {m.status}
                        </Badge>
                      </TableCell>

                      <TableCell className="text-right text-xs text-slate-400 font-mono">
                        {new Date(m.sent_at).toLocaleString()}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      )}

      {/* Tab 2: Template Library */}
      {activeTab === 'templates' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {templates?.map((tpl) => (
            <Card key={tpl.id} className="glass-card">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {getChannelIcon(tpl.channel)}
                    <CardTitle className="text-sm">{tpl.name}</CardTitle>
                  </div>
                  <Badge variant="neutral" size="sm">
                    {tpl.category}
                  </Badge>
                </div>
                {tpl.subject && (
                  <p className="text-xs text-slate-300 font-mono mt-1">
                    Subject: {tpl.subject}
                  </p>
                )}
              </CardHeader>
              <CardContent>
                <div className="p-3 rounded-lg bg-slate-950/80 border border-slate-800 text-xs text-slate-300 font-mono whitespace-pre-wrap">
                  {tpl.body}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Send Message Modal */}
      <SendMessageModal
        isOpen={sendModalOpen}
        onClose={() => setSendModalOpen(false)}
        onSuccess={() => {
          refetchMessages();
        }}
      />
    </div>
  );
};
