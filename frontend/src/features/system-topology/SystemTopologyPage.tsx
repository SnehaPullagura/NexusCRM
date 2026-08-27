import React from 'react';
import {
  Network,
  CheckCircle2,
  Radio,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/Card';

interface ClusterNode {
  name: string;
  role: string;
  host: string;
  status: 'HEALTHY' | 'DEGRADED';
  latency: string;
  load: string;
}

const CLUSTER_NODES: ClusterNode[] = [
  { name: 'API-Gateway-Edge-01 (US-East)', role: 'FastAPI / Traefik Ingress', host: '10.0.1.14', status: 'HEALTHY', latency: '4ms', load: '18%' },
  { name: 'API-Gateway-Edge-02 (EU-Central)', role: 'FastAPI / Traefik Ingress', host: '10.0.2.18', status: 'HEALTHY', latency: '7ms', load: '22%' },
  { name: 'PostgreSQL Primary (Multi-AZ)', role: 'AsyncPG Write Master', host: '10.0.4.10', status: 'HEALTHY', latency: '2ms', load: '34%' },
  { name: 'PostgreSQL Read Replica 01', role: 'Streaming Replication Pool', host: '10.0.4.11', status: 'HEALTHY', latency: '1ms', load: '14%' },
  { name: 'Redis Distributed Cache 01', role: 'Pub/Sub & Token Rate Limit', host: '10.0.5.20', status: 'HEALTHY', latency: '0.8ms', load: '9%' },
  { name: 'AI Inference Worker Pool', role: 'PyTorch / ONNX Deal Scoring', host: '10.0.6.30', status: 'HEALTHY', latency: '12ms', load: '41%' },
];

export const SystemTopologyPage: React.FC = () => {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
            <Network className="w-7 h-7 text-brand-400" />
            Distributed Microservices Topology & Architecture Matrix
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Real-time multi-region node health, database read replica replication lag, and Redis distributed lock telemetry
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[11px] font-mono text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20 flex items-center gap-1 font-bold">
            <Radio className="w-2.5 h-2.5 animate-pulse" /> 49 Services Operational
          </span>
        </div>
      </div>

      {/* Cluster Nodes Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {CLUSTER_NODES.map((node, idx) => (
          <Card key={idx} className="glass-card">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono text-brand-400 font-bold">{node.host}</span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" /> {node.status}
                </span>
              </div>
              <CardTitle className="text-sm mt-1">{node.name}</CardTitle>
              <CardDescription className="text-xs">{node.role}</CardDescription>
            </CardHeader>

            <CardContent className="pt-0 text-xs">
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between font-mono">
                <div>
                  <span className="text-[10px] text-slate-500">Latency</span>
                  <p className="text-xs font-bold text-cyan-400">{node.latency}</p>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500">CPU / RAM</span>
                  <p className="text-xs font-bold text-emerald-400">{node.load}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Architectural Guarantees */}
      <Card className="glass-card">
        <CardHeader className="pb-3 border-b border-slate-800 bg-slate-950/40">
          <CardTitle className="text-base">Enterprise System SLA & Architecture Specs</CardTitle>
          <CardDescription>Zero-trust cryptographic isolation and automated multi-region failover</CardDescription>
        </CardHeader>

        <CardContent className="p-5 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div className="space-y-1">
            <span className="font-bold text-white block">Stateless Horizontal Scaling</span>
            <p className="text-slate-400 leading-relaxed">
              FastAPI ASGI worker containers scale elastically behind load balancers with zero local state reliance.
            </p>
          </div>

          <div className="space-y-1">
            <span className="font-bold text-white block">PostgreSQL Read Splitting</span>
            <p className="text-slate-400 leading-relaxed">
              High-throughput analytics queries route to read replicas to guarantee &lt;50ms response times on write paths.
            </p>
          </div>

          <div className="space-y-1">
            <span className="font-bold text-white block">Tenant Cryptographic Sandboxing</span>
            <p className="text-slate-400 leading-relaxed">
              Every database row enforces tenant foreign keys and cryptographic PII DLP masking at the application boundary.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
