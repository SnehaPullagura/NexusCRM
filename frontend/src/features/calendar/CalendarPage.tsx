import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { calendarService } from '../../services/calendarService';
import { CalendarEvent, CalendarEventType } from '../../types/calendar';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Plus,
  Clock,
  Layers,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Spinner } from '../../components/ui/Spinner';
import { Modal } from '../../components/ui/Modal';
import { ScheduleMeetingModal } from './ScheduleMeetingModal';

export const CalendarPage: React.FC = () => {
  const [currentDate, setCurrentDate] = useState<Date>(new Date());
  const [viewMode, setViewMode] = useState<'MONTH' | 'WEEK' | 'AGENDA'>('MONTH');
  const [selectedType, setSelectedType] = useState<CalendarEventType | 'ALL'>('ALL');
  const [isScheduleOpen, setIsScheduleOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);

  // 1. Fetch Calendar Events
  const { data: events = [], isLoading, refetch } = useQuery({
    queryKey: ['calendar-events'],
    queryFn: () => calendarService.getEvents(),
  });

  // Filter events
  const filteredEvents =
    selectedType === 'ALL'
      ? events
      : events.filter((e) => e.event_type === selectedType);

  // Navigation handlers
  const handlePrev = () => {
    const d = new Date(currentDate);
    if (viewMode === 'MONTH') {
      d.setMonth(d.getMonth() - 1);
    } else if (viewMode === 'WEEK') {
      d.setDate(d.getDate() - 7);
    } else {
      d.setDate(d.getDate() - 1);
    }
    setCurrentDate(d);
  };

  const handleNext = () => {
    const d = new Date(currentDate);
    if (viewMode === 'MONTH') {
      d.setMonth(d.getMonth() + 1);
    } else if (viewMode === 'WEEK') {
      d.setDate(d.getDate() + 7);
    } else {
      d.setDate(d.getDate() + 1);
    }
    setCurrentDate(d);
  };

  const handleToday = () => {
    setCurrentDate(new Date());
  };

  // Month grid helpers
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const firstDay = new Date(year, month, 1).getDay(); // 0 is Sunday
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const monthName = currentDate.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });

  const getEventBadgeColor = (type: CalendarEventType) => {
    switch (type) {
      case 'MEETING':
        return 'bg-brand-500/20 text-brand-300 border-brand-500/30';
      case 'CALL':
        return 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30';
      case 'TASK_DUE':
        return 'bg-amber-500/20 text-amber-300 border-amber-500/30';
      case 'QUOTE_EXPIRY':
        return 'bg-purple-500/20 text-purple-300 border-purple-500/30';
      case 'INVOICE_DUE':
        return 'bg-rose-500/20 text-rose-300 border-rose-500/30';
      default:
        return 'bg-slate-800 text-slate-300 border-slate-700';
    }
  };

  // Days of month cells
  const renderMonthCells = () => {
    const cells = [];
    // Padding before 1st of month
    for (let i = 0; i < firstDay; i++) {
      cells.push(
        <div key={`empty-${i}`} className="min-h-[100px] bg-slate-950/30 border border-slate-900/60 p-2" />
      );
    }

    const todayStr = new Date().toISOString().slice(0, 10);

    for (let day = 1; day <= daysInMonth; day++) {
      const cellDateStr = new Date(year, month, day).toISOString().slice(0, 10);
      const isToday = cellDateStr === todayStr;

      const dayEvents = filteredEvents.filter((e) => {
        const eDateStr = new Date(e.start_time).toISOString().slice(0, 10);
        return eDateStr === cellDateStr;
      });

      cells.push(
        <div
          key={`day-${day}`}
          className={`min-h-[105px] border border-slate-800/80 p-2 flex flex-col justify-between transition hover:border-slate-700 bg-slate-900/30 ${
            isToday ? 'ring-1 ring-brand-500 bg-brand-950/10' : ''
          }`}
        >
          <div className="flex justify-between items-center mb-1">
            <span
              className={`text-xs font-mono font-bold ${
                isToday
                  ? 'w-5 h-5 rounded-full bg-brand-500 text-white flex items-center justify-center'
                  : 'text-slate-400'
              }`}
            >
              {day}
            </span>
            {dayEvents.length > 0 && (
              <span className="text-[10px] text-slate-400 font-mono">
                {dayEvents.length} {dayEvents.length === 1 ? 'event' : 'events'}
              </span>
            )}
          </div>

          {/* Event Pills inside Day cell */}
          <div className="space-y-1 overflow-y-auto max-h-[80px]">
            {dayEvents.slice(0, 3).map((evt) => (
              <button
                key={evt.id}
                onClick={() => setSelectedEvent(evt)}
                className={`w-full text-left px-1.5 py-0.5 rounded border text-[10px] truncate font-medium block transition hover:brightness-125 ${getEventBadgeColor(
                  evt.event_type
                )}`}
              >
                {new Date(evt.start_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}{' '}
                {evt.title}
              </button>
            ))}
            {dayEvents.length > 3 && (
              <span className="text-[9px] text-slate-400 font-mono block text-center">
                +{dayEvents.length - 3} more
              </span>
            )}
          </div>
        </div>
      );
    }

    return cells;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
            <CalendarIcon className="w-6 h-6 text-brand-400" />
            Calendar & Scheduling Hub
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Multi-view calendar consolidating meetings, task deadlines, demo calls, and accounts receivable due dates
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="primary"
            size="sm"
            leftIcon={<Plus className="w-3.5 h-3.5" />}
            onClick={() => setIsScheduleOpen(true)}
          >
            Schedule Meeting
          </Button>
        </div>
      </div>

      {/* Calendar Controls & Filters */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-slate-900/60 p-3 rounded-xl border border-slate-800">
        {/* Date Navigator */}
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={handleToday}>
            Today
          </Button>
          <div className="flex items-center">
            <button
              onClick={handlePrev}
              className="p-1.5 rounded-lg border border-slate-800 text-slate-400 hover:text-white hover:bg-slate-800 transition"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="px-3 font-semibold text-sm text-slate-100 min-w-[150px] text-center">
              {monthName}
            </span>
            <button
              onClick={handleNext}
              className="p-1.5 rounded-lg border border-slate-800 text-slate-400 hover:text-white hover:bg-slate-800 transition"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Event Type Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto text-xs">
          {[
            { label: 'All Events', val: 'ALL' },
            { label: 'Meetings', val: 'MEETING' },
            { label: 'Calls', val: 'CALL' },
            { label: 'Tasks Due', val: 'TASK_DUE' },
            { label: 'Quotes', val: 'QUOTE_EXPIRY' },
            { label: 'Invoices', val: 'INVOICE_DUE' },
          ].map((tab) => (
            <button
              key={tab.val}
              onClick={() => setSelectedType(tab.val as any)}
              className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition ${
                selectedType === tab.val
                  ? 'bg-brand-500/20 text-brand-300 border border-brand-500/30'
                  : 'text-slate-400 hover:text-slate-200 bg-slate-950/60 border border-slate-800'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* View Mode Toggle */}
        <div className="flex items-center rounded-lg bg-slate-950 p-0.5 border border-slate-800">
          {(['MONTH', 'AGENDA'] as const).map((mode) => (
            <button
              key={mode}
              onClick={() => setViewMode(mode)}
              className={`px-3 py-1 rounded-md text-xs font-semibold transition ${
                viewMode === mode
                  ? 'bg-brand-500 text-white shadow'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {mode}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="py-24 flex justify-center">
          <Spinner size="lg" className="text-brand-400" />
        </div>
      ) : viewMode === 'MONTH' ? (
        /* Month View Grid */
        <Card className="glass-card overflow-hidden">
          <div className="grid grid-cols-7 bg-slate-900/90 border-b border-slate-800 text-center py-2 text-xs font-semibold text-slate-400">
            <span>Sun</span>
            <span>Mon</span>
            <span>Tue</span>
            <span>Wed</span>
            <span>Thu</span>
            <span>Fri</span>
            <span>Sat</span>
          </div>
          <div className="grid grid-cols-7 bg-slate-950">{renderMonthCells()}</div>
        </Card>
      ) : (
        /* Agenda List View */
        <Card className="glass-card">
          <CardHeader>
            <CardTitle className="text-base">Upcoming Agenda Schedule</CardTitle>
            <CardDescription>Chronological itinerary of all upcoming scheduled events</CardDescription>
          </CardHeader>
          <CardContent>
            {filteredEvents.length === 0 ? (
              <div className="text-center py-12 text-slate-500 text-xs space-y-2">
                <Layers className="w-8 h-8 mx-auto text-slate-600" />
                <p>No calendar events found.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredEvents.map((evt) => (
                  <div
                    key={evt.id}
                    onClick={() => setSelectedEvent(evt)}
                    className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800/80 hover:border-slate-700 transition flex items-center justify-between cursor-pointer"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-slate-100">{evt.title}</span>
                        <span
                          className={`text-[10px] px-1.5 py-0.5 rounded border font-semibold ${getEventBadgeColor(
                            evt.event_type
                          )}`}
                        >
                          {evt.event_type.replace('_', ' ')}
                        </span>
                      </div>
                      {evt.customer_name && (
                        <p className="text-[11px] text-brand-300 font-medium">
                          Account: {evt.customer_name}
                        </p>
                      )}
                      {evt.description && (
                        <p className="text-xs text-slate-400 line-clamp-1">{evt.description}</p>
                      )}
                    </div>

                    <div className="text-right text-xs font-mono text-slate-300 shrink-0">
                      <div className="flex items-center gap-1 justify-end text-slate-400">
                        <Clock className="w-3.5 h-3.5" />
                        <span>{new Date(evt.start_time).toLocaleString()}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Schedule Meeting Modal */}
      <ScheduleMeetingModal
        isOpen={isScheduleOpen}
        onClose={() => setIsScheduleOpen(false)}
        onSuccess={() => refetch()}
      />

      {/* Event Details Popover Modal */}
      {selectedEvent && (
        <Modal
          isOpen={!!selectedEvent}
          onClose={() => setSelectedEvent(null)}
          title={selectedEvent.title}
          description={`${selectedEvent.event_type.replace('_', ' ')} Schedule Details`}
          maxWidth="md"
        >
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-2 gap-3 p-3 rounded-lg bg-slate-950 border border-slate-800 font-mono">
              <div>
                <span className="text-slate-500 block">Start Time:</span>
                <span className="text-slate-200">
                  {new Date(selectedEvent.start_time).toLocaleString()}
                </span>
              </div>
              {selectedEvent.end_time && (
                <div>
                  <span className="text-slate-500 block">End Time:</span>
                  <span className="text-slate-200">
                    {new Date(selectedEvent.end_time).toLocaleString()}
                  </span>
                </div>
              )}
            </div>

            {selectedEvent.customer_name && (
              <div className="p-3 rounded-lg bg-slate-900/60 border border-slate-800">
                <span className="text-slate-400 block text-[10px] uppercase font-semibold">
                  Linked Customer
                </span>
                <p className="text-sm font-bold text-slate-100 mt-0.5">
                  {selectedEvent.customer_name}
                </p>
              </div>
            )}

            {selectedEvent.description && (
              <div className="space-y-1">
                <span className="text-slate-400 block text-[10px] uppercase font-semibold">
                  Agenda / Notes
                </span>
                <p className="p-3 rounded-lg bg-slate-900/60 border border-slate-800 text-slate-300 leading-relaxed whitespace-pre-line">
                  {selectedEvent.description}
                </p>
              </div>
            )}

            <div className="pt-3 border-t border-slate-800 flex justify-end">
              <Button variant="outline" size="sm" onClick={() => setSelectedEvent(null)}>
                Close
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
