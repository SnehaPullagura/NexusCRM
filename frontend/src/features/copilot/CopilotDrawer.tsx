import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { copilotService } from '../../services/copilotService';
import { CopilotMessage } from '../../types/copilot';
import {
  Bot,
  X,
  Send,
  Sparkles,
  ArrowRight,
  RotateCcw,
} from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Spinner } from '../../components/ui/Spinner';

interface CopilotDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

const STARTER_PROMPTS = [
  'What is the status of my open pipeline and deals?',
  'Who are our top champion customer accounts?',
  'Are there any at-risk deals or pipeline anomalies?',
  'What Next-Best-Actions should the sales team prioritize today?',
];

export const CopilotDrawer: React.FC<CopilotDrawerProps> = ({ isOpen, onClose }) => {
  const navigate = useNavigate();
  const [messages, setMessages] = useState<CopilotMessage[]>([
    {
      id: 'welcome',
      role: 'ASSISTANT',
      content:
        "Hello! I'm your **Nexus Copilot**. I have real-time visibility across all your customers, sales pipelines, Monte Carlo forecasts, and activity history. How can I help you today?",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      suggested_actions: [
        'Check open pipeline pacing',
        'Review top customer accounts',
        'Detect pipeline anomalies',
      ],
    },
  ]);
  const [inputText, setInputText] = useState('');
  const [isSending, setIsSending] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isSending]);

  const handleSendMessage = async (textToSend?: string) => {
    const query = (textToSend || inputText).trim();
    if (!query || isSending) return;

    const userMsg: CopilotMessage = {
      id: `usr_${Date.now()}`,
      role: 'USER',
      content: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputText('');
    setIsSending(true);

    try {
      const res = await copilotService.chat(query);
      const botMsg: CopilotMessage = {
        id: `bot_${Date.now()}`,
        role: 'ASSISTANT',
        content: res.response,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        suggested_actions: res.suggested_actions,
        referenced_entities: res.referenced_entities,
      };
      setMessages((prev) => [...prev, botMsg]);
    } catch (err) {
      const errorMsg: CopilotMessage = {
        id: `err_${Date.now()}`,
        role: 'ASSISTANT',
        content: "I encountered an error connecting to the Nexus AI engine. Please verify your connection and try again.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsSending(false);
    }
  };

  const handleEntityClick = (url: string) => {
    navigate(url);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm transition-opacity" onClick={onClose} />

      {/* Slide-out Panel */}
      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-slate-900 border-l border-slate-800 shadow-2xl flex flex-col animate-in slide-in-from-right duration-200">
          {/* Header */}
          <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/70">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-brand-500/20 border border-brand-500/30 text-brand-300">
                <Bot className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-white flex items-center gap-1.5">
                  Nexus Copilot
                  <span className="px-1.5 py-0.2 rounded bg-brand-500/20 text-brand-300 text-[9px] font-mono">
                    AI Active
                  </span>
                </h2>
                <p className="text-[10px] text-slate-400">Conversational CRM Assistant</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() =>
                  setMessages([
                    {
                      id: 'welcome',
                      role: 'ASSISTANT',
                      content: "Chat cleared. How can I assist you with your pipeline today?",
                      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                    },
                  ])
                }
                title="Reset Chat"
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                onClick={onClose}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Dialogue Message Stream */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 text-xs">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex flex-col ${m.role === 'USER' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[88%] p-3.5 rounded-2xl space-y-2 ${
                    m.role === 'USER'
                      ? 'bg-brand-600 text-white rounded-br-none shadow-lg shadow-brand-500/10'
                      : 'bg-slate-950/80 border border-slate-800 text-slate-200 rounded-bl-none'
                  }`}
                >
                  <p className="leading-relaxed whitespace-pre-wrap">{m.content}</p>

                  {/* Referenced Entities Cards */}
                  {m.referenced_entities && m.referenced_entities.length > 0 && (
                    <div className="space-y-1.5 pt-2 border-t border-slate-800/80">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                        Referenced CRM Entities
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {m.referenced_entities.map((e, idx) => (
                          <button
                            key={idx}
                            onClick={() => handleEntityClick(e.url)}
                            className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-900 border border-brand-500/30 text-[11px] text-brand-300 hover:bg-brand-500/10 transition"
                          >
                            <span>{e.title}</span>
                            <ArrowRight className="w-3 h-3 text-brand-400" />
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Suggested Follow-up Actions */}
                  {m.suggested_actions && m.suggested_actions.length > 0 && (
                    <div className="space-y-1 pt-2 border-t border-slate-800/80">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                        Suggested Actions
                      </span>
                      <div className="flex flex-col gap-1">
                        {m.suggested_actions.map((act, idx) => (
                          <button
                            key={idx}
                            onClick={() => handleSendMessage(act)}
                            className="text-left text-[11px] text-slate-300 hover:text-brand-300 flex items-center gap-1.5 transition"
                          >
                            <Sparkles className="w-3 h-3 text-brand-400 shrink-0" />
                            <span>{act}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
                <span className="text-[9px] font-mono text-slate-500 mt-1 px-1">{m.timestamp}</span>
              </div>
            ))}

            {isSending && (
              <div className="flex items-center gap-2 text-slate-400 p-3 rounded-2xl bg-slate-950/80 border border-slate-800 max-w-[60%]">
                <Spinner size="sm" className="text-brand-400" />
                <span className="text-[11px] font-mono">Analyzing CRM data...</span>
              </div>
            )}
            <div ref={scrollRef} />
          </div>

          {/* Starter Prompts (if chat is short) */}
          {messages.length <= 2 && (
            <div className="px-4 py-2 bg-slate-950/40 border-t border-slate-800/60 space-y-1.5">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                Quick Prompts
              </span>
              <div className="flex flex-wrap gap-1">
                {STARTER_PROMPTS.map((p, i) => (
                  <button
                    key={i}
                    onClick={() => handleSendMessage(p)}
                    className="text-[10px] bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1 text-slate-300 hover:border-brand-500/40 hover:text-white transition"
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Bottom Chat Input */}
          <div className="p-3 border-t border-slate-800 bg-slate-950">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage();
              }}
              className="flex items-center gap-2"
            >
              <input
                type="text"
                placeholder="Ask Copilot anything about your CRM..."
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-brand-500"
              />
              <Button
                type="submit"
                variant="primary"
                size="sm"
                disabled={!inputText.trim() || isSending}
                className="px-3"
              >
                <Send className="w-3.5 h-3.5" />
              </Button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
