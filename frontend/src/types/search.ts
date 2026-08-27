export type SearchEntityType =
  | 'ALL'
  | 'CUSTOMERS'
  | 'CONTACTS'
  | 'LEADS'
  | 'OPPORTUNITIES'
  | 'QUOTES'
  | 'INVOICES'
  | 'TASKS'
  | 'PRODUCTS';

export interface SearchResultItem {
  id: string;
  entity_type: string;
  title: string;
  subtitle?: string;
  description?: string;
  url: string;
  badge?: string;
  badge_color?: string;
  score: number;
  metadata?: Record<string, any>;
}

export interface SearchResponse {
  query: string;
  total_results: number;
  entity_counts: Record<string, number>;
  results: SearchResultItem[];
}

export interface QuickCommand {
  id: string;
  label: string;
  category: string;
  shortcut?: string;
  icon?: string;
  action_type: 'NAVIGATE' | 'ACTION';
  target: string;
}
