import React, { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { dlpService, TestRedactionResult } from '../../services/dlpService';
import {
  Shield,
  Plus,
  EyeOff,
  CheckCircle2,
  Trash2,
  Play,
  X,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Spinner } from '../../components/ui/Spinner';

export const DLPPolicyManagerPage: React.FC = () => {
  const [testInput, setTestInput] = useState(
    'Customer John Doe (SSN: 123-45-6789, email: john.doe@enterprise.com) authorized payment with Visa 4111222233334444.'
  );
  const [testResult, setTestResult] = useState<TestRedactionResult | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Rule Form
  const [ruleName, setRuleName] = useState('');
  const [ruleCat, setRuleCat] = useState('PII');
  const [regexPattern, setRegexPattern] = useState('');
  const [strategy, setStrategy] = useState<'PARTIAL_MASK' | 'REDACT_FULL' | 'HASH_SHA256'>('PARTIAL_MASK');

  const { data: rules, isLoading, refetch } = useQuery({
    queryKey: ['dlp-rules'],
    queryFn: () => dlpService.listRules(),
  });

  const createRuleMutation = useMutation({
    mutationFn: (payload: any) => dlpService.createRule(payload),
    onSuccess: () => {
      setIsModalOpen(false);
      setRuleName('');
      setRegexPattern('');
      refetch();
    },
  });

  const testMutation = useMutation({
    mutationFn: () => dlpService.testRedaction(testInput),
    onSuccess: (res) => {
      setTestResult(res);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => dlpService.deleteRule(id),
    onSuccess: () => {
      refetch();
    },
  });

  const ruleList = rules || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
            <Shield className="w-7 h-7 text-brand-400" />
            Data Loss Prevention (DLP) & PII Redaction Engine
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Automated PCI-DSS credit card masking, GDPR Art. 32 anonymization, and cryptographic SHA-256 field tokenization
          </p>
        </div>

        <Button variant="primary" size="sm" onClick={() => setIsModalOpen(true)} className="flex items-center gap-2">
          <Plus className="w-3.5 h-3.5" />
          <span>New Redaction Rule</span>
        </Button>
      </div>

      {/* Sandbox: Live Masking Tester */}
      <Card className="glass-card">
        <CardHeader className="pb-3 border-b border-slate-800 bg-slate-950/40">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <EyeOff className="w-4 h-4 text-brand-400" />
              <CardTitle className="text-sm">Live Regex Redaction & Tokenization Sandbox</CardTitle>
            </div>

            <Button
              variant="primary"
              size="sm"
              onClick={() => testMutation.mutate()}
              disabled={testMutation.isPending || !testInput.trim()}
              className="flex items-center gap-1.5 text-xs"
            >
              {testMutation.isPending ? <Spinner size="sm" /> : <Play className="w-3.5 h-3.5" />}
              <span>Execute Masking Test</span>
            </Button>
          </div>
        </CardHeader>

        <CardContent className="p-5 space-y-4 text-xs">
          <div>
            <label className="block text-slate-400 mb-1 font-medium">Unredacted Inbound Text / Payload</label>
            <textarea
              rows={3}
              value={testInput}
              onChange={(e) => setTestInput(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white font-mono focus:outline-none focus:border-brand-500 resize-none"
            />
          </div>

          {testResult && (
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold text-emerald-400 uppercase font-mono flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Redacted Output ({testResult.detected_patterns_count} Patterns Detected)
                </span>
                <span className="text-[10px] text-slate-500 font-mono">
                  Rules: {testResult.matched_rules.join(', ') || 'Standard DLP'}
                </span>
              </div>
              <p className="p-3 rounded-lg bg-slate-900 border border-slate-800 font-mono text-cyan-300 text-xs break-all">
                {testResult.redacted_text}
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Rules Directory */}
      <Card className="glass-card">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Active DLP & Masking Policies</CardTitle>
          <CardDescription>Rules applied automatically to customer communications, notes, and attachments</CardDescription>
        </CardHeader>

        <CardContent className="p-0">
          {isLoading ? (
            <div className="py-16 flex justify-center">
              <Spinner size="lg" className="text-brand-400" />
            </div>
          ) : (
            <div className="divide-y divide-slate-800/60 font-mono text-xs">
              {ruleList.map((rule) => (
                <div key={rule.id} className="p-4 hover:bg-slate-850/40 transition flex items-center justify-between">
                  <div className="space-y-1 font-sans">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold font-mono bg-brand-500/10 text-brand-400 border border-brand-500/20">
                        {rule.pattern_category}
                      </span>
                      <h3 className="font-bold text-white text-xs">{rule.name}</h3>
                    </div>
                    <p className="font-mono text-[11px] text-slate-400 break-all">{rule.regex_pattern}</p>
                  </div>

                  <div className="flex items-center gap-3 font-mono">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-900 border border-slate-800 text-cyan-300">
                      {rule.strategy}
                    </span>
                    <button
                      onClick={() => deleteMutation.mutate(rule.id)}
                      className="p-1 rounded text-slate-500 hover:text-rose-400"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* New Rule Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
              <div className="flex items-center gap-2">
                <Shield className="w-4 h-4 text-brand-400" />
                <h3 className="text-sm font-bold text-white">Create DLP Redaction Rule</h3>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="p-1 rounded-lg text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                createRuleMutation.mutate({
                  name: ruleName,
                  pattern_category: ruleCat,
                  regex_pattern: regexPattern,
                  strategy,
                });
              }}
              className="p-5 space-y-4 text-xs"
            >
              <div>
                <label className="block text-slate-400 mb-1 font-medium">Rule Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. EU IBAN Bank Account Number"
                  value={ruleName}
                  onChange={(e) => setRuleName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-brand-500"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1 font-medium">Category</label>
                <select
                  value={ruleCat}
                  onChange={(e) => setRuleCat(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-brand-500"
                >
                  <option value="PII">PII (Personal Identifiable Information)</option>
                  <option value="FINANCIAL">Financial / Payment Data</option>
                  <option value="AUTH_TOKENS">Auth Tokens & API Secrets</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-400 mb-1 font-medium">Regex Pattern *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. \b[A-Z]{2}[0-9]{2}(?:[ ]?[0-9]{4}){4}(?!(?:[ ]?[0-9]){1})\b"
                  value={regexPattern}
                  onChange={(e) => setRegexPattern(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-brand-500"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1 font-medium">Redaction Strategy</label>
                <select
                  value={strategy}
                  onChange={(e) => setStrategy(e.target.value as any)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-brand-500"
                >
                  <option value="PARTIAL_MASK">Partial Masking (Keep last 4)</option>
                  <option value="REDACT_FULL">Full Redaction ([REDACTED])</option>
                  <option value="HASH_SHA256">SHA-256 Pseudonymization</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
                <Button variant="secondary" size="sm" type="button" onClick={() => setIsModalOpen(false)}>
                  Cancel
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  type="submit"
                  disabled={createRuleMutation.isPending || !ruleName.trim() || !regexPattern.trim()}
                >
                  {createRuleMutation.isPending ? <Spinner size="sm" /> : <Plus className="w-3.5 h-3.5 mr-1" />}
                  <span>Save Rule</span>
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
