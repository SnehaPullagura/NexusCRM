import React, { useEffect, useState } from 'react';
import { useOrganization } from '../organizations/OrganizationContext';
import { organizationService } from '../../services/organizationService';
import {
  OrganizationInvitation,
  OrganizationMember,
  Role,
} from '../../types/organization';
import {
  Building2,
  Users,
  ShieldCheck,
  Mail,
  UserPlus,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Settings as SettingsIcon,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Badge } from '../../components/ui/Badge';
import { Table, TableBody, TableCell, TableHead, TableHeaderCell, TableRow } from '../../components/ui/Table';
import { Modal } from '../../components/ui/Modal';
import { Spinner } from '../../components/ui/Spinner';

export const SettingsPage: React.FC = () => {
  const { currentOrganization, refreshOrganizations, hasPermission } = useOrganization();
  const [activeTab, setActiveTab] = useState<'profile' | 'team' | 'invites' | 'roles'>('profile');

  // Org profile state
  const [orgName, setOrgName] = useState(currentOrganization?.name || '');
  const [currency, setCurrency] = useState(currentOrganization?.currency || 'USD');
  const [timezone, setTimezone] = useState(currentOrganization?.timezone || 'UTC');
  const [profileSuccess, setProfileSuccess] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [profileLoading, setProfileLoading] = useState(false);

  // Members & Roles state
  const [members, setMembers] = useState<OrganizationMember[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [invitations, setInvitations] = useState<OrganizationInvitation[]>([]);
  const [isLoadingData, setIsLoadingData] = useState(false);

  // Invite modal state
  const [inviteModalOpen, setInviteModalOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRoleId, setInviteRoleId] = useState('');
  const [inviteError, setInviteError] = useState<string | null>(null);
  const [inviteSuccess, setInviteSuccess] = useState(false);
  const [inviteLoading, setInviteLoading] = useState(false);

  useEffect(() => {
    if (currentOrganization) {
      setOrgName(currentOrganization.name);
      setCurrency(currentOrganization.currency);
      setTimezone(currentOrganization.timezone);
      loadOrganizationData(currentOrganization.id);
    }
  }, [currentOrganization?.id]);

  const loadOrganizationData = async (orgId: string) => {
    setIsLoadingData(true);
    try {
      const [membersData, rolesData, invitesData] = await Promise.all([
        organizationService.listMembers(orgId),
        organizationService.listRoles(orgId),
        organizationService.listInvitations(orgId).catch(() => []),
      ]);
      setMembers(membersData);
      setRoles(rolesData);
      setInvitations(invitesData);
      if (rolesData.length > 0 && !inviteRoleId) {
        const defaultRole = rolesData.find((r) => r.name === 'Sales Representative') || rolesData[0];
        setInviteRoleId(defaultRole.id);
      }
    } catch (err) {
      console.error('Error loading team data:', err);
    } finally {
      setIsLoadingData(false);
    }
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentOrganization) return;
    setProfileError(null);
    setProfileSuccess(false);
    setProfileLoading(true);

    try {
      await organizationService.updateOrganization(currentOrganization.id, {
        name: orgName,
        currency,
        timezone,
      });
      setProfileSuccess(true);
      await refreshOrganizations();
    } catch (err: any) {
      setProfileError(err.response?.data?.error?.message || 'Failed to update organization profile.');
    } finally {
      setProfileLoading(false);
    }
  };

  const handleInviteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentOrganization || !inviteEmail || !inviteRoleId) return;
    setInviteError(null);
    setInviteLoading(true);

    try {
      await organizationService.inviteMember(currentOrganization.id, {
        email: inviteEmail,
        role_id: inviteRoleId,
      });
      setInviteSuccess(true);
      setInviteEmail('');
      setInviteModalOpen(false);
      loadOrganizationData(currentOrganization.id);
    } catch (err: any) {
      setInviteError(err.response?.data?.error?.message || 'Failed to send invitation.');
    } finally {
      setInviteLoading(false);
    }
  };

  const handleRoleChange = async (memberId: string, newRoleId: string) => {
    if (!currentOrganization) return;
    try {
      await organizationService.updateMemberRole(currentOrganization.id, memberId, newRoleId);
      loadOrganizationData(currentOrganization.id);
    } catch (err: any) {
      alert(err.response?.data?.error?.message || 'Failed to update member role.');
    }
  };

  const handleRemoveMember = async (memberId: string, memberName: string) => {
    if (!currentOrganization) return;
    if (!confirm(`Are you sure you want to remove ${memberName} from this organization?`)) return;

    try {
      await organizationService.removeMember(currentOrganization.id, memberId);
      loadOrganizationData(currentOrganization.id);
    } catch (err: any) {
      alert(err.response?.data?.error?.message || 'Failed to remove member.');
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
            <SettingsIcon className="w-6 h-6 text-brand-400" />
            Organization & Workspace Settings
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Configure tenant settings, manage team permissions, and inspect RBAC security roles
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="info" size="md">
            Active: {currentOrganization?.name || 'Workspace'}
          </Badge>
          <Badge variant="default" size="md">
            Role: {currentOrganization?.current_user_role || 'Owner'}
          </Badge>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex border-b border-slate-800 space-x-2 text-xs font-medium">
        <button
          onClick={() => setActiveTab('profile')}
          className={`flex items-center gap-2 px-4 py-2.5 border-b-2 transition ${
            activeTab === 'profile'
              ? 'border-brand-500 text-brand-400 font-semibold'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Building2 className="w-4 h-4" />
          General Profile
        </button>

        <button
          onClick={() => setActiveTab('team')}
          className={`flex items-center gap-2 px-4 py-2.5 border-b-2 transition ${
            activeTab === 'team'
              ? 'border-brand-500 text-brand-400 font-semibold'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Users className="w-4 h-4" />
          Team Members ({members.length})
        </button>

        <button
          onClick={() => setActiveTab('invites')}
          className={`flex items-center gap-2 px-4 py-2.5 border-b-2 transition ${
            activeTab === 'invites'
              ? 'border-brand-500 text-brand-400 font-semibold'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Mail className="w-4 h-4" />
          Pending Invitations ({invitations.length})
        </button>

        <button
          onClick={() => setActiveTab('roles')}
          className={`flex items-center gap-2 px-4 py-2.5 border-b-2 transition ${
            activeTab === 'roles'
              ? 'border-brand-500 text-brand-400 font-semibold'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <ShieldCheck className="w-4 h-4" />
          RBAC Permissions Matrix
        </button>
      </div>

      {/* Tab 1: General Profile */}
      {activeTab === 'profile' && (
        <Card className="glass-card">
          <CardHeader>
            <CardTitle className="text-base">Organization Information</CardTitle>
            <CardDescription>Update your workspace details, base currency, and default operational timezone</CardDescription>
          </CardHeader>
          <CardContent>
            {profileSuccess && (
              <div className="mb-4 rounded-lg bg-emerald-500/10 border border-emerald-500/30 p-3 flex items-center gap-2.5 text-xs text-emerald-300">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                Organization settings updated successfully.
              </div>
            )}
            {profileError && (
              <div className="mb-4 rounded-lg bg-rose-500/10 border border-rose-500/30 p-3 flex items-center gap-2.5 text-xs text-rose-300">
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                {profileError}
              </div>
            )}

            <form onSubmit={handleUpdateProfile} className="space-y-4 max-w-xl">
              <Input
                label="Organization Name"
                value={orgName}
                onChange={(e) => setOrgName(e.target.value)}
                leftIcon={<Building2 className="w-4 h-4" />}
                required
              />

              <Input
                label="Workspace URL Slug"
                value={currentOrganization?.slug || ''}
                disabled
                className="font-mono text-xs"
              />

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-slate-300">Default Currency</label>
                  <select
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value)}
                    className="block w-full rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-xs text-slate-100 focus:border-brand-500 focus:outline-none"
                  >
                    <option value="USD">USD ($)</option>
                    <option value="EUR">EUR (€)</option>
                    <option value="GBP">GBP (£)</option>
                    <option value="INR">INR (₹)</option>
                    <option value="CAD">CAD ($)</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-slate-300">Timezone</label>
                  <select
                    value={timezone}
                    onChange={(e) => setTimezone(e.target.value)}
                    className="block w-full rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-xs text-slate-100 focus:border-brand-500 focus:outline-none"
                  >
                    <option value="UTC">UTC</option>
                    <option value="America/New_York">America/New_York (EST)</option>
                    <option value="America/Chicago">America/Chicago (CST)</option>
                    <option value="America/Los_Angeles">America/Los_Angeles (PST)</option>
                    <option value="Europe/London">Europe/London (GMT)</option>
                    <option value="Asia/Kolkata">Asia/Kolkata (IST)</option>
                  </select>
                </div>
              </div>

              {hasPermission('settings:manage') && (
                <div className="pt-3">
                  <Button type="submit" variant="primary" size="sm" isLoading={profileLoading}>
                    Save Workspace Settings
                  </Button>
                </div>
              )}
            </form>
          </CardContent>
        </Card>
      )}

      {/* Tab 2: Team Members */}
      {activeTab === 'team' && (
        <Card className="glass-card">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-base">Team Members & Access Control</CardTitle>
                <CardDescription>Manage your organization staff, assign role permissions, and remove memberships</CardDescription>
              </div>
              {hasPermission('team:manage') && (
                <Button
                  variant="primary"
                  size="sm"
                  leftIcon={<UserPlus className="w-3.5 h-3.5" />}
                  onClick={() => setInviteModalOpen(true)}
                >
                  Invite Member
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent>
            {inviteSuccess && (
              <div className="mb-4 rounded-lg bg-emerald-500/10 border border-emerald-500/30 p-3 flex items-center gap-2.5 text-xs text-emerald-300">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                Invitation sent successfully.
              </div>
            )}
            {isLoadingData ? (
              <div className="py-8 flex justify-center">
                <Spinner size="md" className="text-brand-400" />
              </div>
            ) : (
            <Table>
              <TableHead>
                <TableRow>
                  <TableHeaderCell>Member</TableHeaderCell>
                  <TableHeaderCell>Role</TableHeaderCell>
                  <TableHeaderCell>Joined Date</TableHeaderCell>
                  <TableHeaderCell className="text-right">Actions</TableHeaderCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {members.map((member) => (
                  <TableRow key={member.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-xs font-bold text-slate-200">
                          {member.user.first_name?.charAt(0)}
                          {member.user.last_name?.charAt(0)}
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-slate-200">{member.user.full_name}</p>
                          <p className="text-[11px] text-slate-400">{member.user.email}</p>
                        </div>
                      </div>
                    </TableCell>

                    <TableCell>
                      {hasPermission('team:manage') && member.role?.name !== 'Owner' ? (
                        <select
                          value={member.role_id}
                          onChange={(e) => handleRoleChange(member.id, e.target.value)}
                          className="bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1 text-xs text-slate-200 focus:border-brand-500 focus:outline-none"
                        >
                          {roles.map((r) => (
                            <option key={r.id} value={r.id}>
                              {r.name}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <Badge
                          variant={member.role?.name === 'Owner' ? 'danger' : 'info'}
                          size="sm"
                        >
                          {member.role?.name || 'Member'}
                        </Badge>
                      )}
                    </TableCell>

                    <TableCell className="text-xs text-slate-400">
                      {new Date(member.joined_at).toLocaleDateString()}
                    </TableCell>

                    <TableCell className="text-right">
                      {hasPermission('team:manage') && member.role?.name !== 'Owner' && (
                        <button
                          onClick={() => handleRemoveMember(member.id, member.user.full_name)}
                          className="p-1.5 text-slate-400 hover:text-rose-400 transition rounded-lg hover:bg-rose-500/10"
                          title="Remove member"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            )}
          </CardContent>
        </Card>
      )}

      {/* Tab 3: Pending Invitations */}
      {activeTab === 'invites' && (
        <Card className="glass-card">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-base">Pending Invitations</CardTitle>
                <CardDescription>Track sent organization invitations and expiry status</CardDescription>
              </div>
              {hasPermission('team:manage') && (
                <Button
                  variant="primary"
                  size="sm"
                  leftIcon={<Mail className="w-3.5 h-3.5" />}
                  onClick={() => setInviteModalOpen(true)}
                >
                  Send New Invite
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent>
            {invitations.length === 0 ? (
              <div className="text-center py-10 text-slate-400 text-xs space-y-2">
                <Mail className="w-8 h-8 mx-auto text-slate-600" />
                <p>No pending invitations for this organization.</p>
              </div>
            ) : (
              <Table>
                <TableHead>
                  <TableRow>
                    <TableHeaderCell>Invited Email</TableHeaderCell>
                    <TableHeaderCell>Assigned Role</TableHeaderCell>
                    <TableHeaderCell>Status</TableHeaderCell>
                    <TableHeaderCell>Expires At</TableHeaderCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {invitations.map((inv) => (
                    <TableRow key={inv.id}>
                      <TableCell className="font-medium text-slate-200 text-xs">{inv.email}</TableCell>
                      <TableCell className="text-xs text-slate-300">{inv.role?.name || 'Sales Representative'}</TableCell>
                      <TableCell>
                        <Badge variant="warning" size="sm">
                          {inv.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-xs text-slate-400">
                        {new Date(inv.expires_at).toLocaleDateString()}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      )}

      {/* Tab 4: Roles & Permissions Matrix */}
      {activeTab === 'roles' && (
        <div className="space-y-4">
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-brand-400" />
                Standard RBAC Roles & Capabilities
              </CardTitle>
              <CardDescription>Pre-configured security roles and granular permission assignments</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {roles.map((r) => (
                  <div key={r.id} className="p-4 rounded-xl border border-slate-800 bg-slate-950/40 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <h4 className="text-sm font-bold text-white">{r.name}</h4>
                      <Badge variant={r.name === 'Owner' ? 'danger' : 'info'} size="sm">
                        {r.permissions.length} perms
                      </Badge>
                    </div>
                    <p className="text-xs text-slate-400">{r.description}</p>
                    <div className="pt-2 border-t border-slate-800/80 flex flex-wrap gap-1">
                      {r.permissions.slice(0, 6).map((p) => (
                        <span
                          key={p.id}
                          className="text-[10px] px-1.5 py-0.5 rounded bg-slate-900 text-slate-400 border border-slate-800 font-mono"
                        >
                          {p.name}
                        </span>
                      ))}
                      {r.permissions.length > 6 && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-brand-500/10 text-brand-400">
                          +{r.permissions.length - 6} more
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Invite Modal */}
      <Modal
        isOpen={inviteModalOpen}
        onClose={() => setInviteModalOpen(false)}
        title="Invite New Team Member"
        description="Send an invitation link to onboard a new user into your organization workspace."
        maxWidth="md"
      >
        {inviteError && (
          <div className="mb-4 rounded-lg bg-rose-500/10 border border-rose-500/30 p-3 flex items-start gap-2.5 text-xs text-rose-300">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            <span>{inviteError}</span>
          </div>
        )}

        <form onSubmit={handleInviteSubmit} className="space-y-4">
          <Input
            label="Member Email Address"
            type="email"
            placeholder="colleague@company.com"
            value={inviteEmail}
            onChange={(e) => setInviteEmail(e.target.value)}
            leftIcon={<Mail className="w-4 h-4" />}
            required
          />

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-300">Assigned Role</label>
            <select
              value={inviteRoleId}
              onChange={(e) => setInviteRoleId(e.target.value)}
              className="block w-full rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-xs text-slate-100 focus:border-brand-500 focus:outline-none"
            >
              {roles
                .filter((r) => r.name !== 'Owner')
                .map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name} — {r.description}
                  </option>
                ))}
            </select>
          </div>

          <div className="pt-4 border-t border-slate-800 flex justify-end gap-2.5">
            <Button type="button" variant="outline" size="sm" onClick={() => setInviteModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm" isLoading={inviteLoading}>
              Send Invitation
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
