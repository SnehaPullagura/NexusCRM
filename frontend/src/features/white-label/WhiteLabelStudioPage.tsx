import React, { useState, useEffect } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { whiteLabelService } from '../../services/whiteLabelService';
import {
  Palette,
  CheckCircle2,
  Lock,
  Save,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Spinner } from '../../components/ui/Spinner';

export const WhiteLabelStudioPage: React.FC = () => {
  const [displayName, setDisplayName] = useState('');
  const [cnameDomain, setCnameDomain] = useState('');
  const [primaryColor, setPrimaryColor] = useState('#0284c7');
  const [accentColor, setAccentColor] = useState('#38bdf8');
  const [logoUrl, setLogoUrl] = useState('');
  const [savedSuccess, setSavedSuccess] = useState(false);

  const { data: brand, isLoading } = useQuery({
    queryKey: ['white-label-branding'],
    queryFn: () => whiteLabelService.getBranding(),
  });

  useEffect(() => {
    if (brand) {
      setDisplayName(brand.company_display_name);
      setCnameDomain(brand.custom_cname_domain || '');
      setPrimaryColor(brand.primary_brand_color);
      setAccentColor(brand.accent_brand_color);
      setLogoUrl(brand.logo_dark_url || '');
    }
  }, [brand]);

  const updateMutation = useMutation({
    mutationFn: (payload: any) => whiteLabelService.updateBranding(payload),
    onSuccess: () => {
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
    },
  });

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateMutation.mutate({
      company_display_name: displayName,
      custom_cname_domain: cnameDomain,
      primary_brand_color: primaryColor,
      accent_brand_color: accentColor,
      logo_dark_url: logoUrl,
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
            <Palette className="w-7 h-7 text-brand-400" />
            White-Label Studio & Multi-Tenant Brand Customization
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Configure vanity CNAME domains, custom TLS certificate provisioning, CSS accent palettes, and portal themes
          </p>
        </div>

        <div className="flex items-center gap-2">
          {savedSuccess && (
            <span className="text-xs text-emerald-400 font-mono flex items-center gap-1 font-bold">
              <CheckCircle2 className="w-3.5 h-3.5" /> Branding Saved!
            </span>
          )}
        </div>
      </div>

      {isLoading ? (
        <div className="py-20 flex justify-center">
          <Spinner size="lg" className="text-brand-400" />
        </div>
      ) : (
        <form onSubmit={handleSave} className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Settings Column */}
          <div className="lg:col-span-7 space-y-4">
            <Card className="glass-card">
              <CardHeader className="pb-3 border-b border-slate-800 bg-slate-950/40">
                <CardTitle className="text-base">Custom Vanity Domain & DNS CNAME</CardTitle>
                <CardDescription>Map your corporate subdomain to NexusCRM with automatic Let's Encrypt SSL</CardDescription>
              </CardHeader>

              <CardContent className="p-5 space-y-4 text-xs">
                <div>
                  <label className="block text-slate-400 mb-1 font-medium">Custom Portal Subdomain (CNAME)</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="crm.yourcompany.com"
                      value={cnameDomain}
                      onChange={(e) => setCnameDomain(e.target.value)}
                      className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-brand-500"
                    />
                    <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-mono text-[10px] font-bold">
                      <Lock className="w-3 h-3" /> SSL ACTIVE
                    </div>
                  </div>
                  <span className="text-[10px] text-slate-500 mt-1 block">
                    DNS Target: Point your CNAME record to <code className="text-brand-300">cname.nexuscrm.cloud</code>
                  </span>
                </div>

                <div>
                  <label className="block text-slate-400 mb-1 font-medium">Portal Application Name</label>
                  <input
                    type="text"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-brand-500"
                  />
                </div>
              </CardContent>
            </Card>

            <Card className="glass-card">
              <CardHeader className="pb-3 border-b border-slate-800 bg-slate-950/40">
                <CardTitle className="text-base">Brand Color Palette & Logo Assets</CardTitle>
                <CardDescription>Tailor the UI appearance for your team and partner accounts</CardDescription>
              </CardHeader>

              <CardContent className="p-5 space-y-4 text-xs">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-slate-400 mb-1 font-medium">Primary Brand Color</label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={primaryColor}
                        onChange={(e) => setPrimaryColor(e.target.value)}
                        className="w-8 h-8 rounded-lg bg-transparent border-0 cursor-pointer"
                      />
                      <input
                        type="text"
                        value={primaryColor}
                        onChange={(e) => setPrimaryColor(e.target.value)}
                        className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white font-mono uppercase"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-slate-400 mb-1 font-medium">Accent Highlight Color</label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={accentColor}
                        onChange={(e) => setAccentColor(e.target.value)}
                        className="w-8 h-8 rounded-lg bg-transparent border-0 cursor-pointer"
                      />
                      <input
                        type="text"
                        value={accentColor}
                        onChange={(e) => setAccentColor(e.target.value)}
                        className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white font-mono uppercase"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-slate-400 mb-1 font-medium">Logo URL (Dark Theme SVG/PNG)</label>
                  <input
                    type="url"
                    placeholder="https://assets.yourcompany.com/logo-white.svg"
                    value={logoUrl}
                    onChange={(e) => setLogoUrl(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-brand-500"
                  />
                </div>

                <div className="pt-2">
                  <Button
                    variant="primary"
                    size="sm"
                    type="submit"
                    disabled={updateMutation.isPending}
                    className="flex items-center gap-1.5"
                  >
                    {updateMutation.isPending ? <Spinner size="sm" /> : <Save className="w-3.5 h-3.5" />}
                    <span>Save White-Label Branding</span>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Live Preview Column */}
          <div className="lg:col-span-5 space-y-4">
            <Card className="glass-card">
              <CardHeader className="pb-3 border-b border-slate-800 bg-slate-950/40">
                <span className="text-[10px] font-mono text-brand-400 font-bold uppercase">Live Preview</span>
                <CardTitle className="text-sm mt-0.5">Branded Navigation & Header Simulation</CardTitle>
              </CardHeader>

              <CardContent className="p-5 space-y-4">
                <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-3">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-lg flex items-center justify-center font-bold text-xs text-white" style={{ backgroundColor: primaryColor }}>
                        N
                      </div>
                      <span className="font-bold text-white text-xs">{displayName || 'Enterprise CRM'}</span>
                    </div>
                    <span className="text-[10px] text-slate-400 font-mono">{cnameDomain || 'app.nexuscrm.cloud'}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      className="px-3 py-1.5 rounded-lg text-xs font-bold text-white transition shadow"
                      style={{ backgroundColor: primaryColor }}
                    >
                      Primary Action
                    </button>
                    <button
                      className="px-3 py-1.5 rounded-lg text-xs font-bold transition border"
                      style={{ color: accentColor, borderColor: `${accentColor}40` }}
                    >
                      Accent Button
                    </button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </form>
      )}
    </div>
  );
};
