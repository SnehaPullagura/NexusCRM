import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { searchService } from '../../services/searchService';
import { SearchEntityType } from '../../types/search';
import {
  Search,
  Building2,
  Users,
  UserCheck,
  TrendingUp,
  FileText,
  CreditCard,
  CheckSquare,
  Package,
  Layers,
  ArrowRight,
  Filter,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Spinner } from '../../components/ui/Spinner';

const ENTITY_ICONS: Record<string, React.ReactNode> = {
  CUSTOMER: <Building2 className="w-4 h-4 text-brand-400" />,
  CONTACT: <Users className="w-4 h-4 text-cyan-400" />,
  LEAD: <UserCheck className="w-4 h-4 text-amber-400" />,
  OPPORTUNITY: <TrendingUp className="w-4 h-4 text-purple-400" />,
  QUOTE: <FileText className="w-4 h-4 text-emerald-400" />,
  INVOICE: <CreditCard className="w-4 h-4 text-rose-400" />,
  TASK: <CheckSquare className="w-4 h-4 text-amber-300" />,
  PRODUCT: <Package className="w-4 h-4 text-cyan-300" />,
};

const ENTITY_FILTERS: Array<{ id: SearchEntityType; label: string; countKey?: string }> = [
  { id: 'ALL', label: 'All Results' },
  { id: 'CUSTOMERS', label: 'Customers', countKey: 'CUSTOMERS' },
  { id: 'CONTACTS', label: 'Contacts', countKey: 'CONTACTS' },
  { id: 'LEADS', label: 'Leads', countKey: 'LEADS' },
  { id: 'OPPORTUNITIES', label: 'Deals', countKey: 'OPPORTUNITIES' },
  { id: 'QUOTES', label: 'Quotes', countKey: 'QUOTES' },
  { id: 'INVOICES', label: 'Invoices', countKey: 'INVOICES' },
  { id: 'TASKS', label: 'Tasks', countKey: 'TASKS' },
  { id: 'PRODUCTS', label: 'Products', countKey: 'PRODUCTS' },
];

export const SearchPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('Inc');
  const [activeFilter, setActiveFilter] = useState<SearchEntityType>('ALL');

  // Search Query
  const { data: searchData, isLoading, refetch } = useQuery({
    queryKey: ['full-search', searchTerm, activeFilter],
    queryFn: () => searchService.search(searchTerm, activeFilter, 50),
  });

  const results = searchData?.results || [];
  const counts = searchData?.entity_counts || {};

  return (
    <div className="space-y-6">
      {/* Header & Prominent Search Input */}
      <div className="pb-4 border-b border-slate-800 space-y-3">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
            <Search className="w-6 h-6 text-brand-400" />
            Unified Cross-Entity Search
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Full-text indexed search across Customers, Contacts, Leads, Deals, Quotes, Invoices, Tasks, and Products
          </p>
        </div>

        <div className="flex gap-2 max-w-2xl">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search across all CRM data..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-slate-950/80 border border-slate-800 rounded-xl pl-10 pr-4 py-2 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-brand-500 font-mono"
            />
          </div>
          <Button variant="primary" size="sm" onClick={() => refetch()}>
            Search
          </Button>
        </div>
      </div>

      {/* Main Grid: Left Facet Sidebar & Right Results */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Left: Facets Sidebar */}
        <div className="lg:col-span-1 space-y-2">
          <div className="flex items-center gap-2 px-1 text-xs font-bold text-slate-400 uppercase tracking-wider">
            <Filter className="w-3.5 h-3.5" />
            <span>Filter by Entity</span>
          </div>

          <div className="space-y-1">
            {ENTITY_FILTERS.map((f) => {
              const count = f.countKey ? counts[f.countKey] || 0 : searchData?.total_results || 0;
              return (
                <button
                  key={f.id}
                  onClick={() => setActiveFilter(f.id)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition ${
                    activeFilter === f.id
                      ? 'bg-brand-600 text-white shadow-lg shadow-brand-500/20'
                      : 'bg-slate-900/40 text-slate-300 hover:bg-slate-800/40 border border-slate-800/60'
                  }`}
                >
                  <span>{f.label}</span>
                  <span
                    className={`px-1.5 py-0.5 rounded text-[10px] font-mono ${
                      activeFilter === f.id ? 'bg-white/20 text-white' : 'bg-slate-950 text-slate-400'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Results Stream */}
        <div className="lg:col-span-3">
          <Card className="glass-card">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-base">Search Results ({results.length})</CardTitle>
                  <CardDescription>
                    Sorted by relevance score for "{searchTerm}"
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              {isLoading ? (
                <div className="py-20 flex justify-center">
                  <Spinner size="md" className="text-brand-400" />
                </div>
              ) : results.length === 0 ? (
                <div className="text-center py-20 text-xs text-slate-500 space-y-1">
                  <Search className="w-8 h-8 mx-auto text-slate-600 mb-1" />
                  <p>No results found matching "{searchTerm}"</p>
                  <p className="text-[10px] text-slate-600">Try a different search term or category filter</p>
                </div>
              ) : (
                <div className="divide-y divide-slate-800/60">
                  {results.map((item) => (
                    <div
                      key={item.id}
                      onClick={() => navigate(item.url)}
                      className="p-4 flex items-center justify-between gap-4 hover:bg-slate-850/40 transition cursor-pointer group"
                    >
                      <div className="flex items-start gap-3 min-w-0">
                        <div className="p-2 rounded-xl bg-slate-950 border border-slate-800 shrink-0 mt-0.5">
                          {ENTITY_ICONS[item.entity_type] || <Layers className="w-4 h-4 text-brand-400" />}
                        </div>
                        <div className="space-y-0.5 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-sm text-slate-100 group-hover:text-brand-300 transition truncate">
                              {item.title}
                            </span>
                            <span className="px-2 py-0.5 rounded bg-slate-950 border border-slate-800 text-[10px] font-mono text-slate-400">
                              {item.badge}
                            </span>
                          </div>
                          {item.subtitle && (
                            <p className="text-xs text-slate-400 truncate">{item.subtitle}</p>
                          )}
                          {item.description && (
                            <p className="text-[11px] text-slate-500 font-mono truncate">
                              {item.description}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <ArrowRight className="w-4 h-4 text-slate-600 group-hover:text-brand-400 transition transform group-hover:translate-x-1" />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};
