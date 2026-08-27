import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { eventStoreService, DomainEventRecord } from '../../services/eventStoreService';
import {
  History,
  Radio,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Spinner } from '../../components/ui/Spinner';

export const EventStreamStudioPage: React.FC = () => {
  const [selectedStream, setSelectedStream] = useState<string>('ALL');
  const [selectedEvent, setSelectedEvent] = useState<DomainEventRecord | null>(null);

  const { data: events, isLoading } = useQuery({
    queryKey: ['domain-events', selectedStream],
    queryFn: () => eventStoreService.listEvents(selectedStream === 'ALL' ? undefined : selectedStream),
  });

  const eventList = events || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
            <History className="w-7 h-7 text-brand-400" />
            Event Sourcing & CQRS Domain Audit Trail Store
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Append-only immutable domain events ledger, aggregate state reconstructor, and temporal point-in-time replay
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[11px] font-mono text-cyan-400 bg-cyan-500/10 px-3 py-1 rounded-full border border-cyan-500/20 flex items-center gap-1 font-bold">
            <Radio className="w-2.5 h-2.5 animate-pulse" /> Append-Only Immutable Store
          </span>
        </div>
      </div>

      {/* Stream Selector Filter */}
      <div className="flex items-center gap-1.5 overflow-x-auto">
        {['ALL', 'OPPORTUNITY', 'QUOTE', 'CONTRACT', 'BILLING', 'CUSTOMER'].map((s) => (
          <Button
            key={s}
            variant={selectedStream === s ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => setSelectedStream(s)}
            className="text-xs uppercase font-mono px-3 py-1"
          >
            {s}
          </Button>
        ))}
      </div>

      {/* Grid: Events List & Payload Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className={selectedEvent ? 'lg:col-span-7' : 'lg:col-span-12'}>
          <Card className="glass-card">
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Domain Event Stream</CardTitle>
              <CardDescription>Ordered sequence of state transitions across entity aggregates</CardDescription>
            </CardHeader>

            <CardContent className="p-0">
              {isLoading ? (
                <div className="py-20 flex justify-center">
                  <Spinner size="lg" className="text-brand-400" />
                </div>
              ) : eventList.length === 0 ? (
                <div className="py-16 text-center text-xs text-slate-500">No domain events recorded.</div>
              ) : (
                <div className="divide-y divide-slate-800/60 font-mono text-xs">
                  {eventList.map((e) => (
                    <div
                      key={e.id}
                      onClick={() => setSelectedEvent(e)}
                      className={`p-4 cursor-pointer transition space-y-2 ${
                        selectedEvent?.id === e.id ? 'bg-brand-950/30 border-l-2 border-brand-500' : 'hover:bg-slate-850/40'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-brand-500/10 text-brand-400 border border-brand-500/20">
                            {e.stream_type}
                          </span>
                          <span className="font-bold text-white font-mono text-xs">{e.event_name}</span>
                        </div>
                        <span className="text-[10px] text-slate-500">v{e.version} • {new Date(e.occurred_at).toLocaleTimeString()}</span>
                      </div>

                      <div className="flex items-center justify-between text-[11px] text-slate-400">
                        <span>Aggregate: <span className="text-cyan-300 font-bold">{e.aggregate_id}</span></span>
                        <span>Actor: <span className="text-slate-300">{e.actor_user_id}</span></span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Payload Inspector */}
        {selectedEvent && (
          <div className="lg:col-span-5 space-y-4">
            <Card className="glass-card">
              <CardHeader className="pb-3 border-b border-slate-800 bg-slate-950/40">
                <span className="text-[10px] font-mono text-brand-400 font-bold uppercase">Event Payload Inspector</span>
                <CardTitle className="text-sm font-mono mt-0.5">{selectedEvent.event_name}</CardTitle>
              </CardHeader>

              <CardContent className="p-4 space-y-3 font-mono text-xs">
                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
                  <span className="text-[10px] text-slate-500 block">Stream Aggregate ID:</span>
                  <span className="text-cyan-300 font-bold">{selectedEvent.aggregate_id}</span>
                </div>

                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
                  <span className="text-[10px] text-slate-500 block">Payload Schema:</span>
                  <pre className="text-[11px] text-emerald-400 overflow-x-auto p-2 rounded bg-slate-900 border border-slate-800">
                    {JSON.stringify(selectedEvent.event_payload, null, 2)}
                  </pre>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
};
