import React, { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { copilotService } from '../../services/copilotService';
import {
  SmartComposeResponse,
  SummarizedNoteResponse,
} from '../../types/copilot';
import {
  Bot,
  Sparkles,
  FileText,
  Mail,
  CheckCircle2,
  Copy,
  Send,
  MessageSquare,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Spinner } from '../../components/ui/Spinner';

export const CopilotHubPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'chat' | 'summarizer' | 'composer'>('summarizer');

  // Tab 1: Chat State
  const [chatInput, setChatInput] = useState('');
  const [chatHistory, setChatHistory] = useState<Array<{ role: string; content: string }>>([
    {
      role: 'ASSISTANT',
      content:
        "Welcome to the **Nexus Copilot Studio**! Ask questions regarding open pipeline metrics, deal probabilities, customer health, or request custom sales email generation.",
    },
  ]);

  const chatMutation = useMutation({
    mutationFn: (msg: string) => copilotService.chat(msg),
    onSuccess: (data, variables) => {
      setChatHistory((prev) => [
        ...prev,
        { role: 'USER', content: variables },
        { role: 'ASSISTANT', content: data.response },
      ]);
      setChatInput('');
    },
  });

  // Tab 2: Summarizer State
  const [rawNotes, setRawNotes] = useState(
    'Sync meeting with VP of Technology at Datadog.\n' +
      'Reviewed current CRM pain points: lack of automated lead scoring and slow pipeline visibility.\n' +
      'Agreed to proceed to 50-seat pilot if SOC2 Type II pack and API specs are delivered by Thursday.\n' +
      'Requested updated pricing proposal with a 15% annual commitment discount.'
  );
  const [summaryResult, setSummaryResult] = useState<SummarizedNoteResponse | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const summarizeMutation = useMutation({
    mutationFn: (notes: string) => copilotService.summarizeNotes({ raw_notes: notes }),
    onSuccess: (data) => {
      setSummaryResult(data);
    },
  });

  // Tab 3: Smart Compose State
  const [composeTopic, setComposeTopic] = useState('POST_DEMO');
  const [recipientName, setRecipientName] = useState('Alexis');
  const [companyName, setCompanyName] = useState('Datadog');
  const [composeResult, setComposeResult] = useState<SmartComposeResponse | null>(null);
  const [copiedCompose, setCopiedCompose] = useState(false);

  const composeMutation = useMutation({
    mutationFn: () =>
      copilotService.smartCompose({
        topic: composeTopic,
        recipient_name: recipientName,
        company_name: companyName,
      }),
    onSuccess: (data) => {
      setComposeResult(data);
    },
  });

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
            <Bot className="w-7 h-7 text-brand-400" />
            Nexus Copilot & AI Conversational Studio
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Real-time conversational CRM querying, automated meeting transcript summarization, and smart email composer
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center gap-1.5 p-1 bg-slate-900 border border-slate-800 rounded-xl">
          <button
            onClick={() => setActiveTab('summarizer')}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition ${
              activeTab === 'summarizer'
                ? 'bg-brand-600 text-white shadow-lg shadow-brand-500/20'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Note Summarizer</span>
          </button>

          <button
            onClick={() => setActiveTab('composer')}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition ${
              activeTab === 'composer'
                ? 'bg-brand-600 text-white shadow-lg shadow-brand-500/20'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Mail className="w-3.5 h-3.5" />
            <span>Smart Compose</span>
          </button>

          <button
            onClick={() => setActiveTab('chat')}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition ${
              activeTab === 'chat'
                ? 'bg-brand-600 text-white shadow-lg shadow-brand-500/20'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>Copilot Chat</span>
          </button>
        </div>
      </div>

      {/* Tab 1: Meeting Note Summarizer */}
      {activeTab === 'summarizer' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Input Textarea */}
          <div className="lg:col-span-5 space-y-4">
            <Card className="glass-card">
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <FileText className="w-4 h-4 text-brand-400" />
                  Meeting Transcript & Call Notes
                </CardTitle>
                <CardDescription>
                  Paste unformatted raw notes or dictate call minutes
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <textarea
                  rows={8}
                  value={rawNotes}
                  onChange={(e) => setRawNotes(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-brand-500 font-mono resize-none"
                  placeholder="Paste meeting notes here..."
                />

                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => summarizeMutation.mutate(rawNotes)}
                  disabled={summarizeMutation.isPending || !rawNotes.trim()}
                  className="w-full flex items-center justify-center gap-2"
                >
                  {summarizeMutation.isPending ? <Spinner size="sm" /> : <Sparkles className="w-3.5 h-3.5" />}
                  <span>Summarize Notes & Generate Action Items</span>
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Right: AI Output */}
          <div className="lg:col-span-7 space-y-4">
            {summaryResult ? (
              <div className="space-y-4 animate-in fade-in duration-150">
                {/* Executive Summary */}
                <Card className="glass-card">
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-xs font-bold uppercase tracking-wider text-slate-400">
                        Executive Summary
                      </CardTitle>
                      <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[10px] font-bold">
                        {summaryResult.sentiment} SENTIMENT
                      </span>
                    </div>
                  </CardHeader>
                  <CardContent className="text-xs text-slate-200 leading-relaxed">
                    {summaryResult.executive_summary}
                  </CardContent>
                </Card>

                {/* Key Decisions & Action Items Table */}
                <Card className="glass-card">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      Extracted Action Items & Assigned Owners
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-0">
                    <div className="divide-y divide-slate-800/60 text-xs">
                      {summaryResult.action_items.map((act, idx) => (
                        <div key={idx} className="p-3 flex items-center justify-between gap-4">
                          <div className="flex items-center gap-2 min-w-0">
                            <CheckCircle2 className="w-4 h-4 text-brand-400 shrink-0" />
                            <span className="text-slate-100 truncate">{act.task}</span>
                          </div>
                          <div className="flex items-center gap-3 shrink-0 font-mono text-[10px]">
                            <span className="px-2 py-0.5 rounded bg-slate-950 border border-slate-800 text-slate-300">
                              {act.owner}
                            </span>
                            <span className="text-amber-400">{act.due_date}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                {/* Follow-up Email Draft */}
                <Card className="glass-card">
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-xs font-bold uppercase tracking-wider text-slate-400">
                        Drafted Client Follow-up Email
                      </CardTitle>
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(summaryResult.suggested_follow_up_email);
                          setCopiedEmail(true);
                          setTimeout(() => setCopiedEmail(false), 2000);
                        }}
                        className="flex items-center gap-1 text-[11px] text-brand-400 hover:text-brand-300"
                      >
                        <Copy className="w-3.5 h-3.5" />
                        <span>{copiedEmail ? 'Copied!' : 'Copy Draft'}</span>
                      </button>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <pre className="p-3 bg-slate-950/80 rounded-xl border border-slate-800 text-slate-300 text-xs font-mono whitespace-pre-wrap leading-relaxed">
                      {summaryResult.suggested_follow_up_email}
                    </pre>
                  </CardContent>
                </Card>
              </div>
            ) : (
              <Card className="glass-card flex items-center justify-center py-24 text-center">
                <div className="space-y-2 text-xs text-slate-500">
                  <FileText className="w-8 h-8 mx-auto text-slate-600 mb-1" />
                  <p>Click "Summarize Notes" to extract decisions and auto-generate follow-up emails</p>
                </div>
              </Card>
            )}
          </div>
        </div>
      )}

      {/* Tab 2: Smart Email Compose */}
      {activeTab === 'composer' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 space-y-4">
            <Card className="glass-card">
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <Mail className="w-4 h-4 text-brand-400" />
                  Email Context Parameters
                </CardTitle>
                <CardDescription>Configure scenario parameters for outbound AI drafting</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">Scenario Topic</label>
                  <select
                    value={composeTopic}
                    onChange={(e) => setComposeTopic(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-brand-500"
                  >
                    <option value="POST_DEMO">Post-Demo Follow-up & Next Steps</option>
                    <option value="RENEWAL_OFFER">Multi-Year Renewal Terms & Expansion</option>
                    <option value="COLD_OUTREACH">Cold Enterprise Executive Outreach</option>
                    <option value="OBJECTION_HANDLING">Competitive ROI & Migration Objection</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">Recipient Name</label>
                  <input
                    type="text"
                    value={recipientName}
                    onChange={(e) => setRecipientName(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-brand-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">Company Name</label>
                  <input
                    type="text"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-brand-500"
                  />
                </div>

                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => composeMutation.mutate()}
                  disabled={composeMutation.isPending}
                  className="w-full flex items-center justify-center gap-2"
                >
                  {composeMutation.isPending ? <Spinner size="sm" /> : <Sparkles className="w-3.5 h-3.5" />}
                  <span>Generate Outreach Email</span>
                </Button>
              </CardContent>
            </Card>
          </div>

          <div className="lg:col-span-7">
            {composeResult ? (
              <Card className="glass-card space-y-4">
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Subject Line</span>
                      <h3 className="text-sm font-bold text-white mt-0.5">{composeResult.subject}</h3>
                    </div>
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(`Subject: ${composeResult.subject}\n\n${composeResult.body}`);
                        setCopiedCompose(true);
                        setTimeout(() => setCopiedCompose(false), 2000);
                      }}
                      className="flex items-center gap-1 text-xs text-brand-400 hover:text-brand-300"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      <span>{copiedCompose ? 'Copied!' : 'Copy Email'}</span>
                    </button>
                  </div>
                </CardHeader>
                <CardContent>
                  <pre className="p-4 bg-slate-950/80 rounded-xl border border-slate-800 text-slate-200 text-xs font-mono whitespace-pre-wrap leading-relaxed">
                    {composeResult.body}
                  </pre>
                </CardContent>
              </Card>
            ) : (
              <Card className="glass-card flex items-center justify-center py-24 text-center">
                <div className="space-y-2 text-xs text-slate-500">
                  <Mail className="w-8 h-8 mx-auto text-slate-600 mb-1" />
                  <p>Click "Generate Outreach Email" to create tailored sales copy</p>
                </div>
              </Card>
            )}
          </div>
        </div>
      )}

      {/* Tab 3: Interactive Copilot Chat */}
      {activeTab === 'chat' && (
        <Card className="glass-card flex flex-col h-[580px]">
          <CardHeader className="pb-3 border-b border-slate-800">
            <CardTitle className="text-base flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-brand-400" />
              Direct Conversational CRM Session
            </CardTitle>
            <CardDescription>Ask questions regarding pipeline pacing, accounts, or forecast targets</CardDescription>
          </CardHeader>
          <CardContent className="flex-1 overflow-y-auto p-4 space-y-4 text-xs">
            {chatHistory.map((m, idx) => (
              <div key={idx} className={`flex flex-col ${m.role === 'USER' ? 'items-end' : 'items-start'}`}>
                <div
                  className={`max-w-[80%] p-3.5 rounded-2xl ${
                    m.role === 'USER'
                      ? 'bg-brand-600 text-white rounded-br-none'
                      : 'bg-slate-950/80 border border-slate-800 text-slate-200 rounded-bl-none'
                  }`}
                >
                  <p className="leading-relaxed whitespace-pre-wrap">{m.content}</p>
                </div>
              </div>
            ))}
            {chatMutation.isPending && (
              <div className="flex items-center gap-2 text-slate-400 p-3 rounded-2xl bg-slate-950/80 border border-slate-800 max-w-[40%]">
                <Spinner size="sm" className="text-brand-400" />
                <span className="text-[11px] font-mono">Analyzing data...</span>
              </div>
            )}
          </CardContent>
          <div className="p-3 border-t border-slate-800 bg-slate-950/60">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (chatInput.trim()) chatMutation.mutate(chatInput);
              }}
              className="flex items-center gap-2"
            >
              <input
                type="text"
                placeholder="Ask about deals, pipeline status, or accounts..."
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-brand-500"
              />
              <Button type="submit" variant="primary" size="sm" disabled={!chatInput.trim() || chatMutation.isPending}>
                <Send className="w-3.5 h-3.5" />
              </Button>
            </form>
          </div>
        </Card>
      )}
    </div>
  );
};
