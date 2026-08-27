import React from 'react';
import {
  Smartphone,
  CheckCircle2,
  Mic,
  MapPin,
  Camera,
  Wifi,
  Battery,
  Layers,
  Bell,
  Search,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/Card';

export const MobileAppPreviewPage: React.FC = () => {

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
            <Smartphone className="w-7 h-7 text-brand-400" />
            Nexus Mobile Field Companion & PWA Simulator
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Offline-first SQLite local caching, geo-fenced client site check-ins, business card optical recognition, and quick voice notes
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[11px] font-mono text-cyan-400 bg-cyan-500/10 px-3 py-1 rounded-full border border-cyan-500/20 flex items-center gap-1 font-bold">
            <Wifi className="w-3 h-3 text-cyan-400" /> Offline Sync Ready
          </span>
        </div>
      </div>

      {/* Simulator Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Mobile Device Frame */}
        <div className="lg:col-span-5 flex justify-center">
          <div className="w-[340px] h-[660px] bg-slate-950 rounded-[48px] p-3.5 shadow-2xl border-4 border-slate-800 relative flex flex-col justify-between overflow-hidden">
            {/* Dynamic Island / Notch */}
            <div className="w-full flex items-center justify-between px-6 pt-2 pb-1 text-[11px] font-mono text-slate-400">
              <span>9:41</span>
              <div className="w-24 h-4 bg-slate-900 rounded-full border border-slate-800 mx-auto" />
              <div className="flex items-center gap-1.5">
                <Wifi className="w-3 h-3" />
                <Battery className="w-3.5 h-3.5" />
              </div>
            </div>

            {/* Mobile Screen Body */}
            <div className="flex-1 overflow-y-auto px-2 py-3 space-y-3 font-sans text-xs">
              {/* Header Bar */}
              <div className="flex items-center justify-between px-1">
                <div>
                  <span className="text-[10px] text-slate-400 font-medium">Welcome back,</span>
                  <h3 className="text-sm font-bold text-white">Elena Rostova</h3>
                </div>
                <div className="w-8 h-8 rounded-full bg-brand-500/20 border border-brand-500 flex items-center justify-center text-brand-300 font-bold">
                  ER
                </div>
              </div>

              {/* Mobile Quick Action Buttons */}
              <div className="grid grid-cols-3 gap-2">
                <button className="p-2.5 rounded-2xl bg-slate-900 border border-slate-800 flex flex-col items-center gap-1.5 hover:border-brand-500 transition">
                  <Mic className="w-4 h-4 text-brand-400" />
                  <span className="text-[9px] text-slate-300 font-medium">Voice Note</span>
                </button>
                <button className="p-2.5 rounded-2xl bg-slate-900 border border-slate-800 flex flex-col items-center gap-1.5 hover:border-emerald-500 transition">
                  <MapPin className="w-4 h-4 text-emerald-400" />
                  <span className="text-[9px] text-slate-300 font-medium">Check-In</span>
                </button>
                <button className="p-2.5 rounded-2xl bg-slate-900 border border-slate-800 flex flex-col items-center gap-1.5 hover:border-cyan-500 transition">
                  <Camera className="w-4 h-4 text-cyan-400" />
                  <span className="text-[9px] text-slate-300 font-medium">Card OCR</span>
                </button>
              </div>

              {/* Today's Agenda Feed */}
              <div className="space-y-2 pt-1">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider px-1">
                  Today's Field Agenda
                </span>

                <div className="p-3 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-white font-bold text-xs">Acme Global Cloud Pitch</span>
                    <span className="text-[10px] font-mono text-cyan-400 font-bold">11:00 AM</span>
                  </div>
                  <p className="text-[11px] text-slate-400">100 Pine St, San Francisco (On-Site)</p>
                </div>

                <div className="p-3 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-white font-bold text-xs">Contract Signing Followup</span>
                    <span className="text-[10px] font-mono text-brand-400 font-bold">2:30 PM</span>
                  </div>
                  <p className="text-[11px] text-slate-400">SaaS Enterprise Tier ($240k)</p>
                </div>
              </div>
            </div>

            {/* Bottom Nav Bar */}
            <div className="w-full bg-slate-900/90 border-t border-slate-800 rounded-3xl p-2 flex justify-around text-slate-400">
              <button className="text-brand-400 font-bold text-[10px] flex flex-col items-center">
                <Layers className="w-4 h-4" />
                <span>Today</span>
              </button>
              <button className="hover:text-white text-[10px] flex flex-col items-center">
                <Search className="w-4 h-4" />
                <span>Pipeline</span>
              </button>
              <button className="hover:text-white text-[10px] flex flex-col items-center">
                <Bell className="w-4 h-4" />
                <span>Alerts</span>
              </button>
            </div>
          </div>
        </div>

        {/* Feature Overview & Specifications */}
        <div className="lg:col-span-7 space-y-4">
          <Card className="glass-card">
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Field Representative Productivity Capabilities</CardTitle>
              <CardDescription>Engineered for outside sales reps requiring instant, resilient access in low-connectivity zones</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
                  <span className="font-bold text-cyan-300 flex items-center gap-1 text-[11px]">
                    <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400" /> Offline SQLite Mirror
                  </span>
                  <p className="text-slate-400 text-[11px]">
                    Seamless two-way background sync with automatic conflict resolution when reconnecting to LTE/5G.
                  </p>
                </div>

                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
                  <span className="font-bold text-emerald-300 flex items-center gap-1 text-[11px]">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Geo-Fenced Client Check-In
                  </span>
                  <p className="text-slate-400 text-[11px]">
                    Verifies rep GPS coordinates against customer office address for automated meeting logging.
                  </p>
                </div>

                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
                  <span className="font-bold text-brand-300 flex items-center gap-1 text-[11px]">
                    <CheckCircle2 className="w-3.5 h-3.5 text-brand-400" /> Business Card OCR
                  </span>
                  <p className="text-slate-400 text-[11px]">
                    On-device vision model extracts names, phone numbers, and emails into contact records in 1.2s.
                  </p>
                </div>

                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
                  <span className="font-bold text-amber-300 flex items-center gap-1 text-[11px]">
                    <CheckCircle2 className="w-3.5 h-3.5 text-amber-400" /> Speech Note Transcription
                  </span>
                  <p className="text-slate-400 text-[11px]">
                    Records post-meeting audio memos and utilizes whisper speech intelligence for instant CRM field mapping.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};
