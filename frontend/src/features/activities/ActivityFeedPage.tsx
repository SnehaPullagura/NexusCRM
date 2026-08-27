import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { crmService } from '../../services/crmService';
import { ActivityType } from '../../types/crm';
import {
  Activity as ActivityIcon,
  Phone,
  Mail,
  Users,
  FileText,
  Sparkles,
  Plus,
  Search,
  Calendar,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Spinner } from '../../components/ui/Spinner';
import { LogActivityModal } from './LogActivityModal';

export const ActivityFeedPage: React.FC = () => {
  const [selectedType, setSelectedType] = useState<ActivityType | 'ALL'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [logModalOpen, setLogModalOpen] = useState(false);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['activities-feed', selectedType, searchQuery],
    queryFn: () =>
      crmService.listActivities({
        page: 1,
        page_size: 50,
        activity_type: selectedType === 'ALL' ? undefined : selectedType,
        search: searchQuery || undefined,
      }),
  });

  const activities = data?.data || [];

  const getActivityIcon = (type: ActivityType) => {
    switch (type) {
      case 'CALL':
        return <Phone className="w-4 h-4 text-emerald-400" />;
      case 'MEETING':
        return <Users className="w-4 h-4 text-cyan-400" />;
      case 'EMAIL':
        return <Mail className="w-4 h-4 text-blue-400" />;
      case 'NOTE':
        return <FileText className="w-4 h-4 text-amber-400" />;
      case 'DEMO':
        return <Sparkles className="w-4 h-4 text-purple-400" />;
      default:
        return <ActivityIcon className="w-4 h-4 text-slate-400" />;
    }
  };

  const getActivityBadgeVariant = (type: ActivityType) => {
    switch (type) {
      case 'CALL':
        return 'success';
      case 'MEETING':
        return 'info';
      case 'EMAIL':
        return 'default';
      case 'NOTE':
        return 'warning';
      case 'DEMO':
        return 'purple';
      default:
        return 'default';
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
            <ActivityIcon className="w-6 h-6 text-brand-400" />
            Unified Activity Stream
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Real-time chronological timeline of customer calls, meetings, notes, demos, and emails
          </p>
        </div>
        <Button
          variant="primary"
          size="sm"
          leftIcon={<Plus className="w-3.5 h-3.5" />}
          onClick={() => setLogModalOpen(true)}
        >
          Log Activity
        </Button>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-slate-900/60 p-3 rounded-xl border border-slate-800">
        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto">
          {(['ALL', 'CALL', 'MEETING', 'EMAIL', 'NOTE', 'DEMO'] as const).map((t) => (
            <button
              key={t}
              onClick={() => setSelectedType(t)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                selectedType === t
                  ? 'bg-brand-500 text-white shadow-md shadow-brand-500/20'
                  : 'bg-slate-950/60 text-slate-400 hover:text-slate-200 border border-slate-800'
              }`}
            >
              {t === 'ALL' ? 'All Activities' : t}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search activities..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-brand-500"
          />
        </div>
      </div>

      {/* Timeline Stream */}
      <Card className="glass-card">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Calendar className="w-4 h-4 text-brand-400" />
            Activity Timeline ({activities.length})
          </CardTitle>
          <CardDescription>Chronological interaction history across all customer accounts</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="py-12 flex justify-center">
              <Spinner size="lg" className="text-brand-400" />
            </div>
          ) : activities.length === 0 ? (
            <div className="text-center py-12 text-slate-400 text-xs space-y-2">
              <ActivityIcon className="w-8 h-8 mx-auto text-slate-600" />
              <p>No activity records logged yet.</p>
              <Button
                variant="outline"
                size="sm"
                className="mt-2"
                onClick={() => setLogModalOpen(true)}
              >
                Log First Activity
              </Button>
            </div>
          ) : (
            <div className="relative pl-6 space-y-6 before:absolute before:left-2.5 before:top-3 before:bottom-3 before:w-0.5 before:bg-slate-800">
              {activities.map((act) => (
                <div key={act.id} className="relative group">
                  {/* Timeline bullet */}
                  <div className="absolute -left-6 top-1.5 w-5 h-5 rounded-full bg-slate-900 border-2 border-slate-700 flex items-center justify-center group-hover:border-brand-500 transition">
                    <div className="w-1.5 h-1.5 rounded-full bg-brand-400" />
                  </div>

                  <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800/80 hover:border-slate-700 transition space-y-2">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-center gap-2">
                        <div className="p-1.5 rounded-lg bg-slate-900 border border-slate-800">
                          {getActivityIcon(act.activity_type)}
                        </div>
                        <div>
                          <h4 className="text-xs font-semibold text-slate-100">{act.title}</h4>
                          <p className="text-[11px] text-slate-400">
                            Recorded by{' '}
                            <span className="text-slate-300 font-medium">
                              {act.performed_by?.full_name || 'Team Member'}
                            </span>{' '}
                            • {new Date(act.performed_at).toLocaleString()}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        {act.duration_minutes ? (
                          <span className="text-[10px] text-slate-400 font-mono">
                            {act.duration_minutes}m
                          </span>
                        ) : null}
                        <Badge variant={getActivityBadgeVariant(act.activity_type) as any} size="sm">
                          {act.activity_type}
                        </Badge>
                      </div>
                    </div>

                    {act.description && (
                      <p className="text-xs text-slate-300 bg-slate-900/40 p-2.5 rounded-lg border border-slate-800/50">
                        {act.description}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Log Activity Modal */}
      <LogActivityModal
        isOpen={logModalOpen}
        onClose={() => setLogModalOpen(false)}
        onSuccess={() => refetch()}
      />
    </div>
  );
};
