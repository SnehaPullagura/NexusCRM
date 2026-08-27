import React, { useState } from 'react';
import { JourneyEvent, JourneyEventType } from '../../types/journey';
import {
  Activity,
  TrendingUp,
  FileText,
  Receipt,
  CheckSquare,
  MessageSquare,
  Filter,
  Calendar,
  Layers,
} from 'lucide-react';
import { Badge } from '../../components/ui/Badge';

interface JourneyTimelineWidgetProps {
  events: JourneyEvent[];
  onFilterChange?: (types?: JourneyEventType[]) => void;
}

export const JourneyTimelineWidget: React.FC<JourneyTimelineWidgetProps> = ({ events }) => {
  const [selectedType, setSelectedType] = useState<JourneyEventType | 'ALL'>('ALL');

  const filteredEvents =
    selectedType === 'ALL'
      ? events
      : events.filter((e) => e.event_type === selectedType);

  const getEventIcon = (type: JourneyEventType) => {
    switch (type) {
      case 'ACTIVITY':
        return <Activity className="w-4 h-4 text-brand-400" />;
      case 'OPPORTUNITY_STAGE':
        return <TrendingUp className="w-4 h-4 text-purple-400" />;
      case 'QUOTE_LIFECYCLE':
        return <FileText className="w-4 h-4 text-cyan-400" />;
      case 'INVOICE_BILLING':
        return <Receipt className="w-4 h-4 text-emerald-400" />;
      case 'TASK_COMPLETED':
        return <CheckSquare className="w-4 h-4 text-blue-400" />;
      case 'COMMUNICATION':
        return <MessageSquare className="w-4 h-4 text-teal-400" />;
      default:
        return <Layers className="w-4 h-4 text-slate-400" />;
    }
  };

  const getBadgeVariant = (type: JourneyEventType) => {
    switch (type) {
      case 'ACTIVITY':
        return 'info';
      case 'OPPORTUNITY_STAGE':
        return 'neutral';
      case 'QUOTE_LIFECYCLE':
        return 'info';
      case 'INVOICE_BILLING':
        return 'success';
      case 'TASK_COMPLETED':
        return 'success';
      case 'COMMUNICATION':
        return 'neutral';
      default:
        return 'neutral';
    }
  };

  return (
    <div className="space-y-4">
      {/* Timeline Filter Pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
        <span className="text-slate-500 flex items-center gap-1 mr-1">
          <Filter className="w-3.5 h-3.5" />
          Filter:
        </span>
        {[
          { label: 'All Events', val: 'ALL' },
          { label: 'Activities', val: 'ACTIVITY' },
          { label: 'Deals', val: 'OPPORTUNITY_STAGE' },
          { label: 'Quotes', val: 'QUOTE_LIFECYCLE' },
          { label: 'Invoices & Billing', val: 'INVOICE_BILLING' },
          { label: 'Tasks', val: 'TASK_COMPLETED' },
          { label: 'Communications', val: 'COMMUNICATION' },
        ].map((item) => (
          <button
            key={item.val}
            onClick={() => setSelectedType(item.val as any)}
            className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition whitespace-nowrap ${
              selectedType === item.val
                ? 'bg-brand-500/20 text-brand-300 border border-brand-500/30'
                : 'text-slate-400 hover:text-slate-200 bg-slate-900/60 border border-slate-800'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Vertical Timeline */}
      {filteredEvents.length === 0 ? (
        <div className="py-12 text-center text-xs text-slate-500 space-y-2">
          <Layers className="w-8 h-8 mx-auto text-slate-600" />
          <p>No journey touchpoints found matching this filter.</p>
        </div>
      ) : (
        <div className="relative pl-6 space-y-6 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-800">
          {filteredEvents.map((evt) => (
            <div key={evt.id} className="relative group">
              {/* Node Icon */}
              <div className="absolute -left-6 top-1 w-5 h-5 rounded-full bg-slate-900 border border-slate-700 flex items-center justify-center group-hover:border-brand-500 transition">
                {getEventIcon(evt.event_type)}
              </div>

              {/* Event Card */}
              <div className="bg-slate-900/60 border border-slate-800/80 rounded-xl p-3.5 hover:border-slate-700 transition">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-1.5">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-100">{evt.title}</span>
                    <Badge variant={getBadgeVariant(evt.event_type) as any} size="sm">
                      {evt.event_type.replace('_', ' ')}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-1 text-[11px] text-slate-400 font-mono">
                    <Calendar className="w-3 h-3 text-slate-500" />
                    <span>{new Date(evt.timestamp).toLocaleString()}</span>
                  </div>
                </div>

                {evt.description && (
                  <p className="text-xs text-slate-300 leading-relaxed">{evt.description}</p>
                )}

                {/* Metadata Tags */}
                {evt.metadata && Object.keys(evt.metadata).length > 0 && (
                  <div className="mt-2.5 pt-2 border-t border-slate-800/60 flex flex-wrap gap-2 text-[10px] font-mono text-slate-400">
                    {Object.entries(evt.metadata).map(([k, v]) => (
                      <span
                        key={k}
                        className="px-1.5 py-0.5 rounded bg-slate-950 border border-slate-800 text-slate-300"
                      >
                        {k}: <span className="text-brand-300 font-semibold">{String(v)}</span>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
