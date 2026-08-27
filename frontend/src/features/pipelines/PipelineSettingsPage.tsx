import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { pipelineService } from '../../services/pipelineService';
import { ArrowLeft, GitBranch, Layers } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Spinner } from '../../components/ui/Spinner';

export const PipelineSettingsPage: React.FC = () => {
  const { data: pipelines, isLoading } = useQuery({
    queryKey: ['pipelines-settings'],
    queryFn: () => pipelineService.listPipelines(),
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-800">
        <div>
          <Link
            to="/opportunities"
            className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-slate-200 transition mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Deals & Kanban</span>
          </Link>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
            <GitBranch className="w-6 h-6 text-brand-400" />
            Sales Pipeline Configurations
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Custom sales workflows, milestone stage ordering, win probabilities, and pipeline templates
          </p>
        </div>
      </div>

      {/* Pipelines List */}
      {isLoading ? (
        <div className="py-20 flex justify-center">
          <Spinner size="lg" className="text-brand-400" />
        </div>
      ) : (
        <div className="space-y-6">
          {pipelines?.map((pipe) => (
            <Card key={pipe.id} className="glass-card">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-brand-500/10 border border-brand-500/20 flex items-center justify-center text-brand-400">
                      <Layers className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <CardTitle className="text-base">{pipe.name}</CardTitle>
                        {pipe.is_default && (
                          <Badge variant="success" size="sm">
                            Default
                          </Badge>
                        )}
                      </div>
                      <CardDescription>{pipe.description || 'Configured sales funnel'}</CardDescription>
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <h4 className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                    Pipeline Stages & Win Probabilities ({pipe.stages.length})
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
                    {pipe.stages.map((stage, idx) => (
                      <div
                        key={stage.id}
                        className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 space-y-2 relative"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-mono text-slate-500">#{idx + 1}</span>
                          <span
                            className="w-2.5 h-2.5 rounded-full"
                            style={{ backgroundColor: stage.color }}
                          />
                        </div>
                        <p className="text-xs font-semibold text-slate-100">{stage.name}</p>
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="text-slate-400">Win Prob:</span>
                          <span className="font-bold text-cyan-400 font-mono">
                            {stage.win_probability}%
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};
