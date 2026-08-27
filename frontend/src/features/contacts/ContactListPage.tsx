import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { crmService } from '../../services/crmService';
import {
  Users,
  UserPlus,
  Search,
  Mail,
  Phone,
  Building2,
  PhoneCall,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Table, TableBody, TableCell, TableHead, TableHeaderCell, TableRow } from '../../components/ui/Table';
import { Spinner } from '../../components/ui/Spinner';
import { CreateContactModal } from './CreateContactModal';
import { LogActivityModal } from '../activities/LogActivityModal';

export const ContactListPage: React.FC = () => {
  const [search, setSearch] = useState('');
  const [decisionMakerOnly, setDecisionMakerOnly] = useState(false);
  const [createModalOpen, setCreateModalOpen] = useState(false);

  // Quick activity log modal state
  const [logModalOpen, setLogModalOpen] = useState(false);
  const [selectedContact, setSelectedContact] = useState<{ id: string; customerId?: string } | null>(null);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['contacts-list', search, decisionMakerOnly],
    queryFn: () =>
      crmService.listContacts({
        page: 1,
        page_size: 50,
        search: search || undefined,
        is_decision_maker: decisionMakerOnly ? true : undefined,
      }),
  });

  const contacts = data?.data || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
            <Users className="w-6 h-6 text-brand-400" />
            Contact Directory
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Centralized stakeholder registry, decision-maker tagging, and communication channels
          </p>
        </div>
        <Button
          variant="primary"
          size="sm"
          leftIcon={<UserPlus className="w-3.5 h-3.5" />}
          onClick={() => setCreateModalOpen(true)}
        >
          Add Contact
        </Button>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-slate-900/60 p-3 rounded-xl border border-slate-800">
        <div className="relative w-full sm:w-80">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search by name, email, job title..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-brand-500"
          />
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={decisionMakerOnly}
              onChange={(e) => setDecisionMakerOnly(e.target.checked)}
              className="rounded border-slate-800 bg-slate-900 text-brand-500 focus:ring-0"
            />
            <span>Key Decision Makers Only</span>
          </label>
        </div>
      </div>

      {/* Contacts Table */}
      <Card className="glass-card">
        <CardHeader>
          <CardTitle className="text-base">All Contacts ({data?.meta?.total_items || contacts.length})</CardTitle>
          <CardDescription>Individuals associated with customer companies and sales opportunities</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="py-12 flex justify-center">
              <Spinner size="lg" className="text-brand-400" />
            </div>
          ) : contacts.length === 0 ? (
            <div className="text-center py-12 text-slate-400 text-xs space-y-2">
              <Users className="w-8 h-8 mx-auto text-slate-600" />
              <p>No contacts found matching your query.</p>
              <Button
                variant="outline"
                size="sm"
                className="mt-2"
                onClick={() => setCreateModalOpen(true)}
              >
                Create First Contact
              </Button>
            </div>
          ) : (
            <Table>
              <TableHead>
                <TableRow>
                  <TableHeaderCell>Contact</TableHeaderCell>
                  <TableHeaderCell>Company</TableHeaderCell>
                  <TableHeaderCell>Role & Title</TableHeaderCell>
                  <TableHeaderCell>Flags</TableHeaderCell>
                  <TableHeaderCell className="text-right">Actions</TableHeaderCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {contacts.map((contact) => (
                  <TableRow key={contact.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-xs font-bold text-slate-200">
                          {contact.first_name.charAt(0)}
                          {contact.last_name.charAt(0)}
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-slate-100">{contact.full_name}</p>
                          <div className="flex items-center gap-2 text-[11px] text-slate-400">
                            <span className="flex items-center gap-1">
                              <Mail className="w-3 h-3 text-slate-500" />
                              {contact.email}
                            </span>
                            {contact.phone && (
                              <span className="flex items-center gap-1">
                                <Phone className="w-3 h-3 text-slate-500" />
                                {contact.phone}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </TableCell>

                    <TableCell>
                      {contact.customer_id ? (
                        <Link
                          to={`/customers/${contact.customer_id}`}
                          className="flex items-center gap-1.5 text-xs text-brand-400 hover:underline"
                        >
                          <Building2 className="w-3.5 h-3.5" />
                          <span>View Account</span>
                        </Link>
                      ) : (
                        <span className="text-xs text-slate-500 italic">No Company</span>
                      )}
                    </TableCell>

                    <TableCell>
                      <p className="text-xs text-slate-200 font-medium">{contact.job_title || 'N/A'}</p>
                      <p className="text-[11px] text-slate-400">{contact.department || 'General'}</p>
                    </TableCell>

                    <TableCell>
                      <div className="flex items-center gap-1.5">
                        {contact.is_primary && (
                          <Badge variant="info" size="sm">
                            Primary
                          </Badge>
                        )}
                        {contact.is_decision_maker && (
                          <Badge variant="purple" size="sm">
                            Decision Maker
                          </Badge>
                        )}
                        {!contact.is_primary && !contact.is_decision_maker && (
                          <span className="text-xs text-slate-500">-</span>
                        )}
                      </div>
                    </TableCell>

                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <Button
                          variant="ghost"
                          size="sm"
                          leftIcon={<PhoneCall className="w-3 h-3 text-emerald-400" />}
                          onClick={() => {
                            setSelectedContact({ id: contact.id, customerId: contact.customer_id || undefined });
                            setLogModalOpen(true);
                          }}
                        >
                          Log Call
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Create Contact Modal */}
      <CreateContactModal
        isOpen={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        onSuccess={() => refetch()}
      />

      {/* Log Activity Modal */}
      {selectedContact && (
        <LogActivityModal
          isOpen={logModalOpen}
          onClose={() => {
            setLogModalOpen(false);
            setSelectedContact(null);
          }}
          onSuccess={() => refetch()}
          contactId={selectedContact.id}
          customerId={selectedContact.customerId}
          defaultType="CALL"
        />
      )}
    </div>
  );
};
