import type { Call } from '@/types';
import { apiFetch } from './apiClient';

export interface CallFilters {
  search?: string;
  status?: string;
  intent?: string;
  sentiment?: string;
  campaignId?: string;
  agentId?: string;
}

// GET /calls
export async function listCalls(filters: CallFilters = {}): Promise<Call[]> {
  return apiFetch<Call[]>('/calls', { query: filters as Record<string, string> });
}

// GET /calls/:id
export async function getCall(id: string): Promise<Call> {
  return apiFetch<Call>(`/calls/${id}`);
}

// GET /calls/recent
export async function listRecentCalls(limit = 6): Promise<Call[]> {
  return apiFetch<Call[]>('/calls/recent', { query: { limit: String(limit) } });
}

// POST /calls/:id/reanalyze
// Re-runs AI analysis on the call transcript through the configured provider.
export async function reanalyzeCall(id: string): Promise<Call & { analysisSource: 'llm' }> {
  return apiFetch(`/calls/${id}/reanalyze`, { method: 'POST' });
}
