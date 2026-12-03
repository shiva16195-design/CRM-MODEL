import { apiFetch } from './apiClient';

export interface SearchResult {
  id: string;
  type: 'Customer' | 'Call' | 'Campaign' | 'AI Agent';
  title: string;
  subtitle: string;
  href: string;
}

// GET /search?q=
export async function globalSearch(query: string): Promise<SearchResult[]> {
  const q = query.trim();
  if (!q) return [];
  return apiFetch<SearchResult[]>('/search', { query: { q } });
}
