import React from 'react';
import { Card, CardContent } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Sparkles, Clock, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '../../components/ui/Button';

interface PhasePlaceholderProps {
  moduleName: string;
  phaseNumber: number;
  description: string;
  deliverables: string[];
}

export const PhasePlaceholder: React.FC<PhasePlaceholderProps> = ({
  moduleName,
  phaseNumber,
  description,
  deliverables,
}) => {
  return (
    <div className="max-w-4xl mx-auto space-y-6 pt-6">
      <div className="flex items-center justify-between">
        <Link to="/">
          <Button variant="ghost" size="sm" leftIcon={<ArrowLeft className="w-4 h-4" />}>
            Back to Overview
          </Button>
        </Link>
        <Badge variant="warning" size="md">
          Phase {phaseNumber} Roadmap
        </Badge>
      </div>

      <Card className="glass-card">
        <CardContent className="p-8 text-center space-y-6">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-brand-500/10 border border-brand-500/30 flex items-center justify-center text-brand-400">
            <Sparkles className="w-8 h-8" />
          </div>

          <div className="space-y-2 max-w-lg mx-auto">
            <h2 className="text-2xl font-bold text-white tracking-tight">{moduleName}</h2>
            <p className="text-xs text-slate-400">{description}</p>
          </div>

          <div className="bg-slate-950/60 rounded-xl p-5 border border-slate-800 text-left max-w-md mx-auto space-y-3">
            <div className="text-xs font-semibold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-brand-400" /> Planned Deliverables:
            </div>
            <ul className="space-y-2 text-xs text-slate-400">
              {deliverables.map((item, idx) => (
                <li key={idx} className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-brand-400" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
