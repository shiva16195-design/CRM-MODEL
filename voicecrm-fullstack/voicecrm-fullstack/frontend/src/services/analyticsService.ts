import type { AnalyticsData } from '@/types';
import { apiFetch } from './apiClient';

export interface AnalyticsFilters {
  dateRange?: string;
  campaignId?: string;
  agentId?: string;
  status?: string;
}

// GET /analytics
export async function getAnalytics(filters: AnalyticsFilters = {}): Promise<AnalyticsData> {
  return apiFetch<AnalyticsData>('/analytics', { query: filters as Record<string, string> });
}
