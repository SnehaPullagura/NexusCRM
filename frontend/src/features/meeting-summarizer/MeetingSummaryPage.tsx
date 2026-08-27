import React, { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { meetingSummarizerService } from '../../services/meetingSummarizerService';
import {
  FileText,
  Sparkles,
  X,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Spinner } from '../../components/ui/Spinner';

export const MeetingSummaryPage: React.FC = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form states
  const [title, setTitle] = useState('');
  const [transcript, setTranscript] = useState('');

  const { data: summaries, isLoading, refetch } = useQuery({
    queryKey: ['meeting-summaries'],
    queryFn: () => meetingSummarizerService.listSummaries(),
  });

  const createMutation = useMutation({
    mutationFn: () =>
      meetingSummarizerService.summarizeMeeting({
        meeting_title: title,
        attendees: ['Executive Stakeholder', 'Solutions Architect'],
        transcript_text: transcript,
      }),
    onSuccess: () => {
      setIsModalOpen(false);
      setTitle('');
      setTranscript('');
      refetch();
    },
  });

  const summaryList = summaries || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
            <FileText className="w-7 h-7 text-brand-400" />
            AI Meeting Summarizer & Action Item Extractor
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Automatic key decision point extraction, executive brief synthesis, and automated task assignment from call transcripts
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="primary" size="sm" onClick={() => setIsModalOpen(true)} className="flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Summarize Transcript</span>
          </Button>
        </div>
      </div>

      {/* Grid of Summaries */}
      <div className="space-y-4">
        {isLoading ? (
          <div className="py-20 flex justify-center">
            <Spinner size="lg" className="text-brand-400" />
          </div>
        ) : (
          summaryList.map((s) => (
            <Card key={s.id} className="glass-card">
              <CardHeader className="pb-3 border-b border-slate-800 bg-slate-950/40">
                <div className="flex items-center justify-between">
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold font-mono bg-brand-500/10 text-brand-400 border border-brand-500/20">
                    {s.meeting_type.replace('_', ' ')}
                  </span>
                  <span className="text-[10px] text-emerald-400 font-mono font-bold">
                    Sentiment: {(s.customer_sentiment_score * 100).toFixed(0)}% Positive
                  </span>
                </div>
                <CardTitle className="text-base mt-2">{s.meeting_title}</CardTitle>
                <CardDescription className="text-xs">
                  Attendees: {s.attendees.join(', ')} • Synthesized on {new Date(s.created_at).toLocaleDateString()}
                </CardDescription>
              </CardHeader>

              <CardContent className="p-5 space-y-4 text-xs">
                <div>
                  <span className="text-[10px] font-mono text-brand-400 font-bold block mb-1 uppercase">Executive Brief:</span>
                  <p className="text-slate-200 leading-relaxed font-medium">{s.executive_summary}</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Decisions */}
                  <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1.5">
                    <span className="text-[10px] font-mono text-cyan-400 font-bold block uppercase">Key Decisions Agreed:</span>
                    <ul className="list-disc pl-4 space-y-1 text-slate-300">
                      {s.key_decisions.map((d, idx) => (
                        <li key={idx}>{d}</li>
                      ))}
                    </ul>
                  </div>

                  {/* Actions */}
                  <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1.5">
                    <span className="text-[10px] font-mono text-amber-400 font-bold block uppercase">Action Items Extracted:</span>
                    <div className="space-y-1 font-mono text-[11px]">
                      {s.action_items.map((a, idx) => (
                        <div key={idx} className="flex items-center justify-between text-slate-300">
                          <span className="font-sans text-xs">
                            <span className="font-bold text-white font-mono">{a.assignee}:</span> {a.task}
                          </span>
                          <span className="text-[10px] text-amber-300 shrink-0 ml-2">Due: {a.due}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-brand-400" />
                <h3 className="text-sm font-bold text-white">AI Meeting Summarizer</h3>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="p-1 rounded-lg text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                createMutation.mutate();
              }}
              className="p-5 space-y-4 text-xs"
            >
              <div>
                <label className="block text-slate-400 mb-1 font-medium">Meeting Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Acme Corp Technical Architecture Deep Dive"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-brand-500"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1 font-medium">Paste Meeting Transcript / Notes *</label>
                <textarea
                  rows={5}
                  required
                  placeholder="Paste conversation transcript or rough meeting notes..."
                  value={transcript}
                  onChange={(e) => setTranscript(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-brand-500 resize-none font-mono"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
                <Button variant="secondary" size="sm" type="button" onClick={() => setIsModalOpen(false)}>
                  Cancel
                </Button>
                <Button variant="primary" size="sm" type="submit" disabled={createMutation.isPending || !title.trim() || !transcript.trim()}>
                  {createMutation.isPending ? <Spinner size="sm" /> : <Sparkles className="w-3.5 h-3.5 mr-1" />}
                  <span>Generate Summary</span>
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
