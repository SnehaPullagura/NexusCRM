import React, { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { assetService } from '../../services/assetService';
import { customerService } from '../../services/customerService';
import {
  Key,
  Plus,
  ShieldCheck,
  CheckCircle2,
  Copy,
  Check,
  X,
  Sparkles,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Spinner } from '../../components/ui/Spinner';

export const CustomerAssetsPage: React.FC = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [verifyKeyInput, setVerifyKeyInput] = useState('');
  const [verifyResult, setVerifyResult] = useState<any>(null);

  // Form states
  const [customerId, setCustomerId] = useState('');
  const [assetName, setAssetName] = useState('');
  const [licenseTier, setLicenseTier] = useState('ENTERPRISE_PLATINUM');
  const [seatCount, setSeatCount] = useState('25');

  const { data: assets, isLoading, refetch } = useQuery({
    queryKey: ['customer-assets'],
    queryFn: () => assetService.listAssets(),
  });

  const { data: customers } = useQuery({
    queryKey: ['customers-for-assets'],
    queryFn: () => customerService.getCustomers({ page: 1, pageSize: 100 }),
  });

  const createMutation = useMutation({
    mutationFn: (payload: any) => assetService.createAsset(payload),
    onSuccess: () => {
      setIsModalOpen(false);
      resetForm();
      refetch();
    },
  });

  const resetForm = () => {
    setCustomerId('');
    setAssetName('');
    setLicenseTier('ENTERPRISE_PLATINUM');
    setSeatCount('25');
  };

  const handleCopy = (key: string) => {
    navigator.clipboard.writeText(key);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!verifyKeyInput.trim()) return;
    try {
      const res = await assetService.verifyLicense(verifyKeyInput.trim());
      setVerifyResult(res);
    } catch {
      setVerifyResult({ is_valid: false, status: 'INVALID_KEY', entitlements: {} });
    }
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerId || !assetName.trim()) return;

    createMutation.mutate({
      customer_id: customerId,
      product_id: 'prod_nexus_core',
      asset_name: assetName,
      license_tier: licenseTier,
      seat_count: parseInt(seatCount) || 10,
    });
  };

  const assetList = assets || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
            <Key className="w-7 h-7 text-brand-400" />
            Software Assets, Licensing & Feature Entitlements
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Issue cryptographically signed license keys, track deployed seat quotas, and verify feature entitlements
          </p>
        </div>

        <Button variant="primary" size="sm" onClick={() => setIsModalOpen(true)} className="flex items-center gap-2">
          <Plus className="w-3.5 h-3.5" />
          <span>Provision New Asset</span>
        </Button>
      </div>

      {/* Top: License Verification Sandbox */}
      <Card className="glass-card">
        <CardHeader className="pb-3 border-b border-slate-800 bg-slate-950/40">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-brand-400" />
            <CardTitle className="text-sm">Cryptographic License Key Verification Sandbox</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="p-4 space-y-3">
          <form onSubmit={handleVerify} className="flex gap-2">
            <div className="relative flex-1">
              <Key className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-500" />
              <input
                type="text"
                placeholder="Enter License Key (e.g. NEXUS-E1A4-F29D-8B01-44CA)..."
                value={verifyKeyInput}
                onChange={(e) => setVerifyKeyInput(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-8 pr-3 py-1.5 text-xs text-white font-mono focus:outline-none focus:border-brand-500"
              />
            </div>
            <Button variant="primary" size="sm" type="submit" className="text-xs">
              Verify Key
            </Button>
          </form>

          {verifyResult && (
            <div
              className={`p-3 rounded-xl border text-xs flex items-center justify-between font-mono ${
                verifyResult.is_valid
                  ? 'bg-emerald-950/20 border-emerald-500/30 text-emerald-300'
                  : 'bg-rose-950/20 border-rose-500/30 text-rose-300'
              }`}
            >
              <div className="flex items-center gap-2">
                {verifyResult.is_valid ? <CheckCircle2 className="w-4 h-4" /> : <X className="w-4 h-4" />}
                <span>
                  Status: <strong>{verifyResult.status}</strong> | Tier: <strong>{verifyResult.license_tier}</strong> |
                  Seats: <strong>{verifyResult.seat_count}</strong>
                </span>
              </div>
              <span className="text-[10px] text-slate-400 font-sans">HMAC SHA-256 Validated</span>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Asset Table */}
      <Card className="glass-card">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Deployed Customer Assets</CardTitle>
          <CardDescription>Active software installations, license keys, and real-time usage metrics</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="py-20 flex justify-center">
              <Spinner size="lg" className="text-brand-400" />
            </div>
          ) : assetList.length === 0 ? (
            <div className="py-16 text-center text-xs text-slate-500">No software assets provisioned yet.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-950/60 text-slate-400 font-mono border-b border-slate-800">
                  <tr>
                    <th className="py-3 px-4">Asset Name</th>
                    <th className="py-3 px-4">Serial Number</th>
                    <th className="py-3 px-4">License Key</th>
                    <th className="py-3 px-4">Tier & Seats</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">Provisioned</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {assetList.map((a) => (
                    <tr key={a.id} className="hover:bg-slate-850/40 transition">
                      <td className="py-3 px-4 font-bold text-white text-xs">{a.asset_name}</td>
                      <td className="py-3 px-4 font-mono text-slate-400 text-[11px]">{a.serial_number}</td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono text-brand-300 text-[11px] bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
                            {a.license_key}
                          </span>
                          <button
                            onClick={() => handleCopy(a.license_key)}
                            className="p-1 rounded hover:bg-slate-800 text-slate-400 hover:text-white"
                          >
                            {copiedKey === a.license_key ? (
                              <Check className="w-3 h-3 text-emerald-400" />
                            ) : (
                              <Copy className="w-3 h-3" />
                            )}
                          </button>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-bold text-slate-200">{a.license_tier}</div>
                        <div className="text-[10px] text-cyan-300 font-mono mt-0.5">{a.seat_count} Licensed Seats</div>
                      </td>
                      <td className="py-3 px-4">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                          <CheckCircle2 className="w-2.5 h-2.5" />
                          {a.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-mono text-slate-400">
                        {new Date(a.provisioned_at).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Provision Asset Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
              <div className="flex items-center gap-2">
                <Key className="w-4 h-4 text-brand-400" />
                <h3 className="text-sm font-bold text-white">Provision Software Asset</h3>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="p-1 rounded-lg text-slate-400 hover:text-white">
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
                  <option value="">Select customer...</option>
                  {customers?.items?.map((cust: any) => (
                    <option key={cust.id} value={cust.id}>
                      {cust.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-400 mb-1 font-medium">Asset Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. NexusCRM Enterprise Cloud Instance #1"
                  value={assetName}
                  onChange={(e) => setAssetName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-brand-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-400 mb-1 font-medium">License Tier</label>
                  <select
                    value={licenseTier}
                    onChange={(e) => setLicenseTier(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-brand-500"
                  >
                    <option value="ENTERPRISE_PLATINUM">Enterprise Platinum</option>
                    <option value="PROFESSIONAL">Professional</option>
                    <option value="STARTER">Starter</option>
                    <option value="CUSTOM_OEM">Custom OEM</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-400 mb-1 font-medium">Seat Count</label>
                  <input
                    type="number"
                    value={seatCount}
                    onChange={(e) => setSeatCount(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-brand-500"
                  />
                </div>
              </div>

              <div className="p-3 rounded-xl bg-brand-500/10 border border-brand-500/20 text-brand-200 text-[11px] flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-brand-400 shrink-0" />
                <span>HMAC-SHA256 license signature will be generated automatically.</span>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
                <Button variant="secondary" size="sm" type="button" onClick={() => setIsModalOpen(false)}>
                  Cancel
                </Button>
                <Button variant="primary" size="sm" type="submit" disabled={createMutation.isPending || !customerId || !assetName.trim()}>
                  {createMutation.isPending ? <Spinner size="sm" /> : <Plus className="w-3.5 h-3.5 mr-1" />}
                  <span>Generate & Issue Key</span>
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
