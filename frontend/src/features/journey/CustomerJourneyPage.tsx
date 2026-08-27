import React, { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { journeyService } from '../../services/journeyService';
import { crmService } from '../../services/crmService';
import { Customer } from '../../types/crm';
import { HealthStatus } from '../../types/journey';
import {
  Layers,
  Heart,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  Flame,
  Activity,
  DollarSign,
  CheckSquare,
  ShieldCheck,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Spinner } from '../../components/ui/Spinner';
import { JourneyTimelineWidget } from './JourneyTimelineWidget';

export const CustomerJourneyPage: React.FC = () => {
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>('');
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [isRecalculating, setIsRecalculating] = useState(false);

  // 1. Fetch Customers
  useEffect(() => {
    crmService.listCustomers({ page: 1, page_size: 100 }).then((res) => {
      setCustomers(res.data);
      if (res.data.length > 0 && !selectedCustomerId) {
        setSelectedCustomerId(res.data[0].id);
      }
    });
  }, []);

  // 2. Fetch Journey Data
  const {
    data: journeyData,
    isLoading: isJourneyLoading,
    refetch: refetchJourney,
  } = useQuery({
    queryKey: ['customer-journey', selectedCustomerId],
    queryFn: () => journeyService.getCustomerJourney(selectedCustomerId),
    enabled: !!selectedCustomerId,
  });

  // 3. Fetch Tenant Overview
  const { data: overviewStats } = useQuery({
    queryKey: ['journey-overview-stats'],
    queryFn: () => journeyService.getOverviewStats(),
  });

  const handleRecalculate = async () => {
    if (!selectedCustomerId) return;
    setIsRecalculating(true);
    try {
      await journeyService.recalculateHealth(selectedCustomerId);
      refetchJourney();
    } catch (err) {
      alert('Failed to recalculate health score.');
    } finally {
      setIsRecalculating(false);
    }
  };

  const health = journeyData?.health;

  const getHealthBadge = (status?: HealthStatus) => {
    switch (status) {
      case 'EXCELLENT':
        return <Badge variant="success" size="md">Excellent (80-100)</Badge>;
      case 'HEALTHY':
        return <Badge variant="info" size="md">Healthy (60-79)</Badge>;
      case 'AT_RISK':
        return <Badge variant="warning" size="md">At Risk (40-59)</Badge>;
      case 'CRITICAL':
        return <Badge variant="danger" size="md">Critical (&lt;40)</Badge>;
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
            <Layers className="w-6 h-6 text-brand-400" />
            Customer Journey Intelligence & 360 Timeline
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Deterministic algorithmic health scoring, cross-channel touchpoint aggregation, and risk diagnostics
          </p>
        </div>

        {/* Customer Account Picker */}
        <div className="flex items-center gap-3">
          <div className="space-y-1">
            <select
              value={selectedCustomerId}
              onChange={(e) => setSelectedCustomerId(e.target.value)}
              className="bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs font-semibold text-slate-100 focus:border-brand-500 focus:outline-none"
            >
              {customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} (Health: {c.health_score})
                </option>
              ))}
            </select>
          </div>

          <Button
            variant="outline"
            size="sm"
            leftIcon={<RefreshCw className={`w-3.5 h-3.5 ${isRecalculating ? 'animate-spin' : ''}`} />}
            onClick={handleRecalculate}
            disabled={isRecalculating || !selectedCustomerId}
          >
            Recalculate
          </Button>
        </div>
      </div>

      {/* Tenant-Wide Overview Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="glass-card">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-400 font-medium">Average Account Health</p>
              <p className="text-xl font-bold text-white mt-0.5">
                {overviewStats?.average_health_score || 100}/100
              </p>
            </div>
            <div className="p-2.5 rounded-xl bg-brand-500/10 border border-brand-500/20 text-brand-400">
              <Heart className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-400 font-medium">Excellent Accounts</p>
              <p className="text-xl font-bold text-emerald-400 mt-0.5">
                {overviewStats?.excellent_count || 0}
              </p>
            </div>
            <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
              <ShieldCheck className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-400 font-medium">At Risk / Critical</p>
              <p className="text-xl font-bold text-rose-400 mt-0.5">
                {(overviewStats?.at_risk_count || 0) + (overviewStats?.critical_count || 0)}
              </p>
            </div>
            <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400">
              <AlertTriangle className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-400 font-medium">Touchpoint Events</p>
              <p className="text-xl font-bold text-cyan-400 mt-0.5">
                {overviewStats?.recent_events_count || 0}
              </p>
            </div>
            <div className="p-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400">
              <Activity className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>
      </div>

      {isJourneyLoading ? (
        <div className="py-20 flex justify-center">
          <Spinner size="lg" className="text-brand-400" />
        </div>
      ) : !journeyData ? (
        <div className="text-center py-20 text-slate-400 text-xs">
          <p>Please select a customer account above to view journey intelligence.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Health Diagnostics Column */}
          <div className="space-y-6 lg:col-span-1">
            {/* Health Score Gauge Card */}
            <Card className="glass-card">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm">Deterministic Health Score</CardTitle>
                  {getHealthBadge(health?.health_status)}
                </div>
                <CardDescription>Algorithmic engagement & financial evaluation</CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                {/* Score Number Display */}
                <div className="text-center py-3 bg-slate-950/60 rounded-xl border border-slate-800">
                  <div className="text-5xl font-black tracking-tight bg-gradient-to-r from-brand-400 via-cyan-300 to-emerald-400 bg-clip-text text-transparent">
                    {health?.overall_score}
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1 uppercase tracking-wider font-semibold">
                    Overall Health Index / 100
                  </p>
                </div>

                {/* 4 Category Breakdown Bars */}
                <div className="space-y-3 text-xs">
                  <div>
                    <div className="flex justify-between text-slate-300 mb-1">
                      <span className="flex items-center gap-1.5">
                        <Activity className="w-3.5 h-3.5 text-brand-400" />
                        Engagement & Recency
                      </span>
                      <span className="font-mono font-bold text-brand-400">
                        {health?.engagement_score}/30
                      </span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-900 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-brand-500 rounded-full"
                        style={{ width: `${((health?.engagement_score || 0) / 30) * 100}%` }}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-slate-300 mb-1">
                      <span className="flex items-center gap-1.5">
                        <Flame className="w-3.5 h-3.5 text-purple-400" />
                        Pipeline & Won Deals
                      </span>
                      <span className="font-mono font-bold text-purple-400">
                        {health?.pipeline_score}/25
                      </span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-900 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-purple-500 rounded-full"
                        style={{ width: `${((health?.pipeline_score || 0) / 25) * 100}%` }}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-slate-300 mb-1">
                      <span className="flex items-center gap-1.5">
                        <DollarSign className="w-3.5 h-3.5 text-emerald-400" />
                        Payment & Invoicing
                      </span>
                      <span className="font-mono font-bold text-emerald-400">
                        {health?.payment_score}/25
                      </span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-900 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-emerald-500 rounded-full"
                        style={{ width: `${((health?.payment_score || 0) / 25) * 100}%` }}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-slate-300 mb-1">
                      <span className="flex items-center gap-1.5">
                        <CheckSquare className="w-3.5 h-3.5 text-blue-400" />
                        Task SLA Adherence
                      </span>
                      <span className="font-mono font-bold text-blue-400">
                        {health?.task_sla_score}/20
                      </span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-900 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-blue-500 rounded-full"
                        style={{ width: `${((health?.task_sla_score || 0) / 20) * 100}%` }}
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Diagnostic Signals Card */}
            <Card className="glass-card">
              <CardHeader>
                <CardTitle className="text-sm">Diagnostic Health Signals</CardTitle>
                <CardDescription>AI and rule-based engagement indicators</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3 text-xs">
                {/* Positive Signals */}
                {health?.positive_signals && health.positive_signals.length > 0 && (
                  <div className="space-y-1.5">
                    <p className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider">
                      Positive Drivers
                    </p>
                    {health.positive_signals.map((sig, idx) => (
                      <div
                        key={idx}
                        className="flex items-start gap-2 bg-emerald-500/10 border border-emerald-500/20 p-2 rounded-lg text-emerald-300 text-[11px]"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                        <span>{sig}</span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Risk Factors */}
                {health?.risk_factors && health.risk_factors.length > 0 ? (
                  <div className="space-y-1.5 pt-2">
                    <p className="text-[10px] font-bold text-rose-400 uppercase tracking-wider">
                      Churn Risk Factors
                    </p>
                    {health.risk_factors.map((risk, idx) => (
                      <div
                        key={idx}
                        className="flex items-start gap-2 bg-rose-500/10 border border-rose-500/20 p-2 rounded-lg text-rose-300 text-[11px]"
                      >
                        <AlertTriangle className="w-3.5 h-3.5 text-rose-400 shrink-0 mt-0.5" />
                        <span>{risk}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-2 rounded-lg bg-slate-900 border border-slate-800 text-[11px] text-slate-400 text-center">
                    No critical risk factors detected.
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Chronological Event Stream Column */}
          <div className="lg:col-span-2">
            <Card className="glass-card">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-base">
                      {journeyData.customer_name} — 360 Event Stream
                    </CardTitle>
                    <CardDescription>
                      Aggregated chronological timeline ({journeyData.total_events} events, {journeyData.milestones_count} business milestones)
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <JourneyTimelineWidget events={journeyData.events} />
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
};
