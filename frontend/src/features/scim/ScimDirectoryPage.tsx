import React, { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { scimService } from '../../services/scimService';
import {
  Users2,
  Plus,
  Radio,
  X,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Spinner } from '../../components/ui/Spinner';

export const ScimDirectoryPage: React.FC = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form states
  const [userName, setUserName] = useState('');
  const [givenName, setGivenName] = useState('');
  const [familyName, setFamilyName] = useState('');

  const { data: scimData, isLoading, refetch } = useQuery({
    queryKey: ['scim-users'],
    queryFn: () => scimService.listUsers(),
  });

  const createMutation = useMutation({
    mutationFn: (payload: any) => scimService.createUser(payload),
    onSuccess: () => {
      setIsModalOpen(false);
      setUserName('');
      setGivenName('');
      setFamilyName('');
      refetch();
    },
  });

  const users = scimData?.Resources || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
            <Users2 className="w-7 h-7 text-brand-400" />
            SCIM 2.0 Identity Directory & IdP Provisioning
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Automated lifecycle provisioning (JIT / SCIM 2.0 RFC 7644) connected with Okta, Microsoft Entra ID, and Google Workspace
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[11px] font-mono text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20 flex items-center gap-1 font-bold">
            <Radio className="w-2.5 h-2.5 animate-pulse" /> SCIM 2.0 Endpoint Active
          </span>
          <Button variant="primary" size="sm" onClick={() => setIsModalOpen(true)} className="flex items-center gap-1.5 ml-2">
            <Plus className="w-3.5 h-3.5" />
            <span>Provision User</span>
          </Button>
        </div>
      </div>

      {/* Directory Table */}
      <Card className="glass-card">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Directory Users ({scimData?.totalResults ?? 0})</CardTitle>
          <CardDescription>Accounts provisioned automatically via identity provider SCIM push events</CardDescription>
        </CardHeader>

        <CardContent className="p-0">
          {isLoading ? (
            <div className="py-20 flex justify-center">
              <Spinner size="lg" className="text-brand-400" />
            </div>
          ) : users.length === 0 ? (
            <div className="py-16 text-center text-xs text-slate-500">No SCIM directory users found.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-950/60 text-slate-400 font-mono border-b border-slate-800">
                  <tr>
                    <th className="py-2.5 px-4">User Name / Email</th>
                    <th className="py-2.5 px-4">Full Name</th>
                    <th className="py-2.5 px-4">Assigned Groups</th>
                    <th className="py-2.5 px-4">SCIM Status</th>
                    <th className="py-2.5 px-4">IdP Protocol</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-mono">
                  {users.map((u) => (
                    <tr key={u.id} className="hover:bg-slate-850/40 transition">
                      <td className="py-3 px-4">
                        <span className="font-bold text-white text-xs">{u.userName}</span>
                        <span className="block text-[10px] text-slate-500">{u.emails[0]?.value}</span>
                      </td>
                      <td className="py-3 px-4 text-slate-300 font-sans text-xs">
                        {u.name.givenName} {u.name.familyName}
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex flex-wrap gap-1">
                          {u.groups.map((g, idx) => (
                            <span key={idx} className="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800 text-[10px] text-cyan-300">
                              {g}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                          {u.active ? 'ACTIVE' : 'SUSPENDED'}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-slate-400 text-[11px]">RFC 7644 §3.3</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Provision User Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
              <div className="flex items-center gap-2">
                <Users2 className="w-4 h-4 text-brand-400" />
                <h3 className="text-sm font-bold text-white">Provision SCIM Directory User</h3>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="p-1 rounded-lg text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                createMutation.mutate({
                  userName,
                  name: { givenName, familyName },
                  emails: [{ value: userName, primary: true }],
                  active: true,
                });
              }}
              className="p-5 space-y-4 text-xs"
            >
              <div>
                <label className="block text-slate-400 mb-1 font-medium">User Email (User Principal Name) *</label>
                <input
                  type="email"
                  required
                  placeholder="e.g. sophia.chen@enterprise.com"
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-brand-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 mb-1 font-medium">Given Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="Sophia"
                    value={givenName}
                    onChange={(e) => setGivenName(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-brand-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 mb-1 font-medium">Family Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="Chen"
                    value={familyName}
                    onChange={(e) => setFamilyName(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-brand-500"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
                <Button variant="secondary" size="sm" type="button" onClick={() => setIsModalOpen(false)}>
                  Cancel
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  type="submit"
                  disabled={createMutation.isPending || !userName.trim()}
                >
                  {createMutation.isPending ? <Spinner size="sm" /> : <Plus className="w-3.5 h-3.5 mr-1" />}
                  <span>Provision Account</span>
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
