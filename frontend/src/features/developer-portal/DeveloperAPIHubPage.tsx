import React, { useState } from 'react';
import {
  Code,
  Copy,
  Check,
  Layers,
  ExternalLink,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';

interface EndpointSpec {
  method: 'GET' | 'POST' | 'PUT' | 'DELETE';
  path: string;
  tag: string;
  summary: string;
  scope: string;
}

const API_ENDPOINTS: EndpointSpec[] = [
  { method: 'GET', path: '/api/v1/customers', tag: 'Customers', summary: 'List and filter enterprise customers', scope: 'organization:read' },
  { method: 'POST', path: '/api/v1/customers', tag: 'Customers', summary: 'Create new customer organization', scope: 'organization:admin' },
  { method: 'POST', path: '/api/v1/opportunities', tag: 'Pipeline', summary: 'Create enterprise deal with stage probabilities', scope: 'organization:read' },
  { method: 'POST', path: '/api/v1/contracts/{id}/execute-sign', tag: 'Contracts', summary: 'Execute legally binding electronic signature', scope: 'organization:admin' },
  { method: 'POST', path: '/api/v1/cpq-pricing/calculate-quote', tag: 'CPQ Pricing', summary: 'Simulate tiered discounts and multi-year prepay rates', scope: 'organization:read' },
  { method: 'POST', path: '/api/v1/documents/generate', tag: 'Documents', summary: 'Hydrate merge variables and compile PDF contract', scope: 'organization:read' },
  { method: 'POST', path: '/api/v1/webhooks/subscriptions', tag: 'Webhooks', summary: 'Subscribe HTTPS endpoint to real-time events', scope: 'organization:admin' },
  { method: 'GET', path: '/api/v1/assets/verify-license/{key}', tag: 'Assets', summary: 'Verify software activation key and entitlements', scope: 'organization:read' },
  { method: 'POST', path: '/api/v1/telephony/calls', tag: 'Telephony', summary: 'Log phone session with speech sentiment analysis', scope: 'organization:read' },
];

export const DeveloperAPIHubPage: React.FC = () => {
  const [selectedEndpoint, setSelectedEndpoint] = useState<EndpointSpec>(API_ENDPOINTS[0]);
  const [selectedLang, setSelectedLang] = useState<'curl' | 'typescript' | 'python'>('typescript');
  const [copied, setCopied] = useState(false);

  const getCodeSnippet = (ep: EndpointSpec, lang: string) => {
    if (lang === 'curl') {
      return `curl -X ${ep.method} "https://api.nexuscrm.cloud${ep.path}" \\
  -H "Authorization: Bearer nex_live_9a48fbc21008" \\
  -H "Content-Type: application/json" \\
  -H "X-Organization-Id: org_enterprise_01"`;
    }
    if (lang === 'typescript') {
      return `import { NexusClient } from '@nexuscrm/sdk';

const client = new NexusClient({
  apiKey: 'nex_live_9a48fbc21008',
  baseUrl: 'https://api.nexuscrm.cloud'
});

const response = await client.request({
  method: '${ep.method}',
  path: '${ep.path}'
});

console.log('Result:', response.data);`;
    }
    return `import httpx

headers = {
    "Authorization": "Bearer nex_live_9a48fbc21008",
    "Content-Type": "application/json",
    "X-Organization-Id": "org_enterprise_01"
}

with httpx.Client(base_url="https://api.nexuscrm.cloud") as client:
    response = client.request("${ep.method}", "${ep.path}", headers=headers)
    print(response.json())`;
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(getCodeSnippet(selectedEndpoint, selectedLang));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
            <Code className="w-7 h-7 text-brand-400" />
            Developer Platform & OpenAPI 3.1 Contract Hub
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Explore 38+ microservice REST API contracts, generate typed client SDK snippets, and manage production API keys
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => window.open('http://127.0.0.1:8000/docs', '_blank')}
            className="flex items-center gap-1.5 text-xs text-brand-300"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>Interactive Swagger UI</span>
          </Button>
        </div>
      </div>

      {/* Grid: Endpoints Explorer + Code Playground */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: API Directory */}
        <div className="lg:col-span-5 space-y-4">
          <Card className="glass-card">
            <CardHeader className="pb-3 border-b border-slate-800 bg-slate-950/40">
              <CardTitle className="text-base flex items-center gap-2">
                <Layers className="w-4 h-4 text-brand-400" />
                API Route Catalog
              </CardTitle>
              <CardDescription>Select an endpoint to generate client code and inspect schemas</CardDescription>
            </CardHeader>

            <CardContent className="p-0 max-h-[580px] overflow-y-auto divide-y divide-slate-800/60">
              {API_ENDPOINTS.map((ep, idx) => (
                <div
                  key={idx}
                  onClick={() => setSelectedEndpoint(ep)}
                  className={`p-3.5 cursor-pointer transition text-xs space-y-1 ${
                    selectedEndpoint.path === ep.path && selectedEndpoint.method === ep.method
                      ? 'bg-brand-950/30 border-l-2 border-brand-500'
                      : 'hover:bg-slate-850/40'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 font-mono">
                      <span
                        className={`px-1.5 py-0.5 rounded font-bold text-[10px] ${
                          ep.method === 'GET'
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                            : ep.method === 'POST'
                            ? 'bg-brand-500/10 text-brand-400 border border-brand-500/20'
                            : 'bg-amber-500/10 text-amber-400'
                        }`}
                      >
                        {ep.method}
                      </span>
                      <span className="text-white font-bold truncate max-w-[200px]">{ep.path}</span>
                    </div>
                    <span className="text-[10px] text-slate-500 font-mono">{ep.tag}</span>
                  </div>
                  <p className="text-slate-400 text-[11px] line-clamp-1">{ep.summary}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Code Snippet Playground */}
        <div className="lg:col-span-7 space-y-4">
          <Card className="glass-card flex flex-col h-full">
            <CardHeader className="pb-3 border-b border-slate-800 bg-slate-950/40">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <span className="text-[10px] font-mono text-brand-400 font-bold uppercase">{selectedEndpoint.tag}</span>
                  <CardTitle className="text-sm mt-0.5">{selectedEndpoint.summary}</CardTitle>
                </div>

                <div className="flex items-center gap-1.5">
                  {(['typescript', 'python', 'curl'] as const).map((lang) => (
                    <Button
                      key={lang}
                      variant={selectedLang === lang ? 'primary' : 'secondary'}
                      size="sm"
                      onClick={() => setSelectedLang(lang)}
                      className="text-[10px] font-mono px-2 py-0.5 uppercase"
                    >
                      {lang}
                    </Button>
                  ))}
                </div>
              </div>
            </CardHeader>

            <CardContent className="p-4 space-y-4 flex-1 flex flex-col justify-between">
              {/* Code Snippet Box */}
              <div className="relative rounded-xl bg-slate-950 border border-slate-800 p-4 font-mono text-xs text-slate-200 overflow-x-auto">
                <button
                  onClick={handleCopy}
                  className="absolute right-3 top-3 p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-white transition"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
                <pre>{getCodeSnippet(selectedEndpoint, selectedLang)}</pre>
              </div>

              {/* Security & Authentication Info */}
              <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 grid grid-cols-2 gap-3 text-xs font-mono">
                <div>
                  <span className="text-slate-500 text-[10px]">Required OAuth Scope</span>
                  <p className="text-cyan-300 font-bold mt-0.5">{selectedEndpoint.scope}</p>
                </div>
                <div>
                  <span className="text-slate-500 text-[10px]">Rate Limit Tier</span>
                  <p className="text-emerald-400 font-bold mt-0.5">10,000 req / minute</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};
