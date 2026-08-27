import React, { useState } from 'react';
import {
  Search,
  Download,
  BookOpen,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';

interface CollateralItem {
  id: string;
  title: string;
  category: 'battlecard' | 'deck' | 'whitepaper' | 'case-study';
  format: string;
  size: string;
  updatedAt: string;
  description: string;
  tag: string;
}

const COLLATERAL_DATA: CollateralItem[] = [
  {
    id: 'c1',
    title: 'Enterprise Competitive Battlecard: Salesforce vs NexusCRM',
    category: 'battlecard',
    format: 'PDF',
    size: '1.8 MB',
    updatedAt: '2 days ago',
    description: 'Key architectural differentiators, sub-second latency advantage, zero-tier pricing model.',
    tag: 'Displacement',
  },
  {
    id: 'c2',
    title: 'SOC 2 Type II & EU GDPR Security Whitepaper',
    category: 'whitepaper',
    format: 'PDF',
    size: '3.4 MB',
    updatedAt: '1 week ago',
    description: 'Detailed cryptographic boundary specs, AES-256 GCM storage encryption, and SAML SSO.',
    tag: 'Security & InfoSec',
  },
  {
    id: 'c3',
    title: 'Executive Pitch Deck: AI-Powered Unified Revenue Operations',
    category: 'deck',
    format: 'PPTX',
    size: '8.2 MB',
    updatedAt: '3 days ago',
    description: 'Quarterly pitch template with customer ROI proof points and automated CPQ walkthroughs.',
    tag: 'Executive Pitch',
  },
  {
    id: 'c4',
    title: 'FinTech Customer Case Study: 400% ROI & 14-Day Payback',
    category: 'case-study',
    format: 'PDF',
    size: '2.1 MB',
    updatedAt: 'Just now',
    description: 'Detailed analysis of Fortune 500 bank scaling from 50 to 2,000 seats with zero downtime.',
    tag: 'Social Proof',
  },
];

export const ContentHubPage: React.FC = () => {
  const [selectedCat, setSelectedCat] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filtered = COLLATERAL_DATA.filter((item) => {
    const matchesCat = selectedCat === 'all' || item.category === selectedCat;
    const matchesSearch = item.title.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
            <BookOpen className="w-7 h-7 text-brand-400" />
            Sales Enablement Content Hub & Battlecard Library
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            High-converting sales decks, competitor displacement battlecards, InfoSec whitepapers, and verified ROI case studies
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => alert('Collateral package generated for field download.')}
            className="flex items-center gap-1.5 text-xs text-brand-300"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download Rep Field Pack</span>
          </Button>
        </div>
      </div>

      {/* Filter Tabs & Search */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto">
          {['all', 'battlecard', 'deck', 'whitepaper', 'case-study'].map((cat) => (
            <Button
              key={cat}
              variant={selectedCat === cat ? 'primary' : 'secondary'}
              size="sm"
              onClick={() => setSelectedCat(cat)}
              className="text-xs uppercase font-mono px-3 py-1"
            >
              {cat.replace('-', ' ')}
            </Button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search collateral assets..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-brand-500 font-sans"
          />
        </div>
      </div>

      {/* Collateral Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((item) => (
          <Card key={item.id} className="glass-card flex flex-col justify-between">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <span className="px-2 py-0.5 rounded text-[10px] font-bold font-mono bg-brand-500/10 text-brand-400 border border-brand-500/20">
                  {item.tag}
                </span>
                <span className="text-[10px] text-slate-500 font-mono">
                  {item.format} • {item.size}
                </span>
              </div>
              <CardTitle className="text-sm mt-2">{item.title}</CardTitle>
              <CardDescription className="text-xs">{item.description}</CardDescription>
            </CardHeader>

            <CardContent className="pt-0 flex items-center justify-between text-xs">
              <span className="text-[10px] text-slate-500 font-mono">Updated {item.updatedAt}</span>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => alert(`Downloading asset: ${item.title}`)}
                className="flex items-center gap-1 text-xs text-brand-300"
              >
                <Download className="w-3 h-3" />
                <span>Download Asset</span>
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};
