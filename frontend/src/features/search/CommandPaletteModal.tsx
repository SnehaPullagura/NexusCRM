import React, { useEffect, useRef, useState } from 'react';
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
  CornerDownLeft,
  Sparkles,
} from 'lucide-react';
import { Spinner } from '../../components/ui/Spinner';

interface CommandPaletteModalProps {
  isOpen: boolean;
  onClose: () => void;
}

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

const FILTER_OPTIONS: Array<{ id: SearchEntityType; label: string }> = [
  { id: 'ALL', label: 'All' },
  { id: 'CUSTOMERS', label: 'Customers' },
  { id: 'LEADS', label: 'Leads' },
  { id: 'OPPORTUNITIES', label: 'Deals' },
  { id: 'QUOTES', label: 'Quotes' },
  { id: 'INVOICES', label: 'Invoices' },
  { id: 'TASKS', label: 'Tasks' },
];

export const CommandPaletteModal: React.FC<CommandPaletteModalProps> = ({ isOpen, onClose }) => {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<SearchEntityType>('ALL');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  // 1. Fetch Commands
  const { data: commands = [] } = useQuery({
    queryKey: ['quick-commands'],
    queryFn: () => searchService.getCommands(),
    enabled: isOpen,
  });

  // 2. Fetch Search Results
  const { data: searchData, isLoading } = useQuery({
    queryKey: ['global-search', query, activeFilter],
    queryFn: () => searchService.search(query, activeFilter, 15),
    enabled: isOpen && query.trim().length > 0,
  });

  const results = searchData?.results || [];

  // Focus input when opened
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
      setQuery('');
      setSelectedIndex(0);
    }
  }, [isOpen]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;

      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        const maxLen = query.trim() ? results.length : commands.length;
        if (maxLen > 0) setSelectedIndex((prev) => (prev + 1) % maxLen);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        const maxLen = query.trim() ? results.length : commands.length;
        if (maxLen > 0) setSelectedIndex((prev) => (prev - 1 + maxLen) % maxLen);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (query.trim() && results[selectedIndex]) {
          navigate(results[selectedIndex].url);
          onClose();
        } else if (!query.trim() && commands[selectedIndex]) {
          navigate(commands[selectedIndex].target);
          onClose();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, query, results, commands, selectedIndex, navigate, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4">
      {/* Backdrop */}
      <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md" onClick={onClose} />

      {/* Modal Container */}
      <div className="relative w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[580px] animate-in fade-in zoom-in-95 duration-100">
        {/* Search Header Input */}
        <div className="flex items-center px-4 py-3.5 border-b border-slate-800 bg-slate-950/60">
          <Search className="w-5 h-5 text-slate-400 mr-3 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            placeholder="Search customers, deals, leads, quotes, invoices... (or type a command)"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            className="w-full bg-transparent text-sm text-slate-100 placeholder-slate-500 focus:outline-none"
          />
          <div className="flex items-center gap-1 text-[10px] font-mono text-slate-400 bg-slate-800 px-1.5 py-0.5 rounded border border-slate-700">
            <span>ESC</span>
          </div>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-1.5 px-4 py-2 bg-slate-950/40 border-b border-slate-800/80 overflow-x-auto">
          {FILTER_OPTIONS.map((f) => (
            <button
              key={f.id}
              onClick={() => setActiveFilter(f.id)}
              className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition ${
                activeFilter === f.id
                  ? 'bg-brand-500/20 text-brand-300 border border-brand-500/30'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Content Body */}
        <div className="overflow-y-auto flex-1 p-2 divide-y divide-slate-800/40">
          {isLoading ? (
            <div className="py-16 flex justify-center">
              <Spinner size="md" className="text-brand-400" />
            </div>
          ) : query.trim().length > 0 ? (
            /* Search Results Mode */
            results.length === 0 ? (
              <div className="text-center py-16 text-xs text-slate-500 space-y-1">
                <Search className="w-6 h-6 mx-auto text-slate-600 mb-1" />
                <p>No matching entities found for "{query}"</p>
                <p className="text-[10px] text-slate-600">Try adjusting your keyword or filter</p>
              </div>
            ) : (
              results.map((item, idx) => {
                const isSelected = idx === selectedIndex;
                return (
                  <div
                    key={item.id}
                    onClick={() => {
                      navigate(item.url);
                      onClose();
                    }}
                    onMouseEnter={() => setSelectedIndex(idx)}
                    className={`p-3 rounded-xl transition cursor-pointer flex items-center justify-between gap-3 ${
                      isSelected ? 'bg-brand-500/10 border border-brand-500/30' : 'hover:bg-slate-800/40'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="p-2 rounded-lg bg-slate-950 border border-slate-800 shrink-0">
                        {ENTITY_ICONS[item.entity_type] || <Layers className="w-4 h-4 text-brand-400" />}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-xs text-slate-100 truncate">{item.title}</span>
                          {item.badge && (
                            <span className="px-1.5 py-0.5 rounded bg-slate-950 border border-slate-800 text-[10px] font-mono text-slate-400">
                              {item.badge}
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-400 truncate">{item.subtitle}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {isSelected && (
                        <span className="hidden sm:flex items-center gap-1 text-[10px] font-mono text-brand-400">
                          <span>Open</span>
                          <CornerDownLeft className="w-3 h-3" />
                        </span>
                      )}
                      <ArrowRight className="w-3.5 h-3.5 text-slate-600" />
                    </div>
                  </div>
                );
              })
            )
          ) : (
            /* Commands Mode (Empty Query) */
            <div className="space-y-4 p-2">
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider px-2">
                  Navigation & Quick Shortcuts
                </span>
                <div className="space-y-1 mt-1.5">
                  {commands.map((cmd, idx) => {
                    const isSelected = idx === selectedIndex;
                    return (
                      <div
                        key={cmd.id}
                        onClick={() => {
                          navigate(cmd.target);
                          onClose();
                        }}
                        onMouseEnter={() => setSelectedIndex(idx)}
                        className={`p-2.5 rounded-xl transition cursor-pointer flex items-center justify-between text-xs ${
                          isSelected
                            ? 'bg-brand-500/10 text-white border border-brand-500/30'
                            : 'text-slate-300 hover:bg-slate-800/40'
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <Sparkles className="w-3.5 h-3.5 text-brand-400" />
                          <span>{cmd.label}</span>
                        </div>
                        {cmd.shortcut && (
                          <span className="px-1.5 py-0.5 rounded bg-slate-950 border border-slate-800 text-[10px] font-mono text-slate-400">
                            {cmd.shortcut}
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-2.5 bg-slate-950/80 border-t border-slate-800 text-[11px] text-slate-500 flex items-center justify-between px-4">
          <div className="flex items-center gap-3">
            <span>↑↓ Navigate</span>
            <span>↵ Select</span>
            <span>ESC Close</span>
          </div>
          <span className="font-mono text-[10px] text-slate-400">Nexus Search Engine</span>
        </div>
      </div>
    </div>
  );
};
