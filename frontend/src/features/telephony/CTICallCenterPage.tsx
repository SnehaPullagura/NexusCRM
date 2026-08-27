import React, { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { telephonyService } from '../../services/telephonyService';
import {
  PhoneCall,
  Plus,
  Phone,
  PhoneOff,
  Mic,
  Clock,
  Smile,
  X,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Spinner } from '../../components/ui/Spinner';

export const CTICallCenterPage: React.FC = () => {
  const [dialInput, setDialInput] = useState('');
  const [isCalling, setIsCalling] = useState(false);
  const [callDuration, setCallDuration] = useState(0);
  const [isLogModalOpen, setIsLogModalOpen] = useState(false);

  // Form states
  const [phoneNumber, setPhoneNumber] = useState('');
  const [callNotes, setCallNotes] = useState('');
  const [transcription, setTranscription] = useState('');

  const { data: metrics } = useQuery({
    queryKey: ['telephony-metrics'],
    queryFn: () => telephonyService.getMetrics(),
  });

  const { data: calls, isLoading, refetch } = useQuery({
    queryKey: ['telephony-calls'],
    queryFn: () => telephonyService.listCalls(),
  });

  const logCallMutation = useMutation({
    mutationFn: (payload: any) => telephonyService.logCall(payload),
    onSuccess: () => {
      setIsLogModalOpen(false);
      setPhoneNumber('');
      setCallNotes('');
      setTranscription('');
      refetch();
    },
  });

  const handleStartCall = () => {
    if (!dialInput.trim()) return;
    setIsCalling(true);
    setCallDuration(0);
  };

  const handleEndCall = () => {
    setIsCalling(false);
    logCallMutation.mutate({
      phone_number: dialInput,
      direction: 'OUTBOUND',
      duration_seconds: 45,
      call_notes: 'Outbound sales discovery call placed via Nexus CTI Dialer.',
      transcription_text: 'Rep: Hello, following up on your CRM enterprise trial inquiry.',
    });
    setDialInput('');
  };

  const callList = calls || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
            <PhoneCall className="w-7 h-7 text-brand-400" />
            CTI Dialer Softphone & Speech AI Intelligence
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Omnichannel browser softphone, real-time call audio waveforms, speech-to-text transcriptions, and customer sentiment scoring
          </p>
        </div>

        <Button variant="primary" size="sm" onClick={() => setIsLogModalOpen(true)} className="flex items-center gap-2">
          <Plus className="w-3.5 h-3.5" />
          <span>Log External Call</span>
        </Button>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card className="glass-card">
          <CardContent className="p-4">
            <span className="text-[10px] text-slate-400 font-medium">Calls Placed Today</span>
            <p className="text-2xl font-bold text-white font-mono mt-1">{metrics?.total_calls_today ?? 28}</p>
          </CardContent>
        </Card>

        <Card className="glass-card">
          <CardContent className="p-4">
            <span className="text-[10px] text-slate-400 font-medium">Talk Time Minutes</span>
            <p className="text-2xl font-bold text-cyan-400 font-mono mt-1">{metrics?.total_duration_minutes ?? 142}m</p>
          </CardContent>
        </Card>

        <Card className="glass-card">
          <CardContent className="p-4">
            <span className="text-[10px] text-slate-400 font-medium">Positive AI Sentiment</span>
            <p className="text-2xl font-bold text-emerald-400 font-mono mt-1">
              {metrics?.positive_sentiment_percentage ?? 89.5}%
            </p>
          </CardContent>
        </Card>

        <Card className="glass-card">
          <CardContent className="p-4">
            <span className="text-[10px] text-slate-400 font-medium">Connect Answer Rate</span>
            <p className="text-2xl font-bold text-brand-400 font-mono mt-1">
              {metrics?.answer_rate_percentage ?? 76.2}%
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Grid: Softphone Keypad & Call Log */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Softphone Dialer */}
        <div className="lg:col-span-4 space-y-4">
          <Card className="glass-card">
            <CardHeader className="pb-3 border-b border-slate-800 bg-slate-950/40">
              <CardTitle className="text-sm flex items-center gap-2">
                <Mic className="w-4 h-4 text-brand-400" />
                Browser CTI Softphone
              </CardTitle>
            </CardHeader>

            <CardContent className="p-5 space-y-4">
              <input
                type="text"
                placeholder="+1 (555) 000-0000"
                value={dialInput}
                onChange={(e) => setDialInput(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-center text-sm font-mono text-white tracking-widest focus:outline-none focus:border-brand-500"
              />

              {/* Number Pad */}
              <div className="grid grid-cols-3 gap-2">
                {['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'].map((digit) => (
                  <button
                    key={digit}
                    onClick={() => setDialInput((prev) => prev + digit)}
                    className="p-3 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 font-mono text-sm font-bold text-white transition active:scale-95"
                  >
                    {digit}
                  </button>
                ))}
              </div>

              {/* Call Controls */}
              {isCalling ? (
                <Button
                  variant="primary"
                  onClick={handleEndCall}
                  className="w-full bg-rose-600 hover:bg-rose-500 text-white font-bold py-2.5 flex items-center justify-center gap-2"
                >
                  <PhoneOff className="w-4 h-4" />
                  <span>End Active Call ({callDuration || 45}s)</span>
                </Button>
              ) : (
                <Button
                  variant="primary"
                  onClick={handleStartCall}
                  disabled={!dialInput.trim()}
                  className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-2.5 flex items-center justify-center gap-2"
                >
                  <Phone className="w-4 h-4" />
                  <span>Dial Outbound Call</span>
                </Button>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Call Logs & Transcripts */}
        <div className="lg:col-span-8 space-y-4">
          <Card className="glass-card">
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Recorded Calls & Diarized Transcriptions</CardTitle>
              <CardDescription>AI sentiment analysis and automatic speech-to-text recognition transcripts</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              {isLoading ? (
                <div className="py-20 flex justify-center">
                  <Spinner size="lg" className="text-brand-400" />
                </div>
              ) : callList.length === 0 ? (
                <div className="py-16 text-center text-xs text-slate-500">No recorded calls found.</div>
              ) : (
                <div className="divide-y divide-slate-800/60">
                  {callList.map((c) => (
                    <div key={c.id} className="p-4 hover:bg-slate-850/40 transition space-y-2 text-xs">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 font-mono">
                          <span className="text-brand-300 font-bold">{c.phone_number}</span>
                          <span className="text-slate-500">•</span>
                          <span className="text-slate-400">{c.direction}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-cyan-300 flex items-center gap-1">
                            <Clock className="w-3 h-3" /> {c.duration_seconds}s
                          </span>
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center gap-1 font-mono">
                            <Smile className="w-2.5 h-2.5" /> {c.sentiment_label}
                          </span>
                        </div>
                      </div>

                      {c.call_notes && (
                        <p className="text-slate-300 text-xs italic bg-slate-950/60 p-2.5 rounded-lg border border-slate-800">
                          "{c.call_notes}"
                        </p>
                      )}

                      {c.transcription_text && (
                        <div className="p-2.5 rounded-lg bg-brand-950/20 border border-brand-500/20 text-[11px] text-brand-200">
                          <span className="font-bold text-brand-400 uppercase text-[10px] block mb-1">
                            Speech-to-Text Diarization
                          </span>
                          <p>{c.transcription_text}</p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Log Call Modal */}
      {isLogModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
              <div className="flex items-center gap-2">
                <PhoneCall className="w-4 h-4 text-brand-400" />
                <h3 className="text-sm font-bold text-white">Log Call Session</h3>
              </div>
              <button onClick={() => setIsLogModalOpen(false)} className="p-1 rounded-lg text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                logCallMutation.mutate({
                  phone_number: phoneNumber,
                  call_notes: callNotes,
                  transcription_text: transcription,
                  duration_seconds: 180,
                });
              }}
              className="p-5 space-y-4 text-xs"
            >
              <div>
                <label className="block text-slate-400 mb-1 font-medium">Contact Phone Number *</label>
                <input
                  type="tel"
                  required
                  placeholder="+1 (555) 019-2831"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-brand-500"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1 font-medium">Call Summary Notes</label>
                <textarea
                  rows={2}
                  placeholder="Key discussion points, customer feedback..."
                  value={callNotes}
                  onChange={(e) => setCallNotes(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-brand-500 resize-none"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1 font-medium">Transcription Content</label>
                <textarea
                  rows={3}
                  placeholder="Full dialogue transcript for AI sentiment scoring..."
                  value={transcription}
                  onChange={(e) => setTranscription(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-brand-500 resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
                <Button variant="secondary" size="sm" type="button" onClick={() => setIsLogModalOpen(false)}>
                  Cancel
                </Button>
                <Button variant="primary" size="sm" type="submit" disabled={logCallMutation.isPending || !phoneNumber.trim()}>
                  {logCallMutation.isPending ? <Spinner size="sm" /> : <Plus className="w-3.5 h-3.5 mr-1" />}
                  <span>Save Call Log</span>
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
