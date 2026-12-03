import type { Campaign } from '@/types';
import { apiFetch } from './apiClient';

// GET /campaigns
export async function listCampaigns(): Promise<Campaign[]> {
  return apiFetch<Campaign[]>('/campaigns');
}

// GET /campaigns/:id
export async function getCampaign(id: string): Promise<Campaign> {
  return apiFetch<Campaign>(`/campaigns/${id}`);
}

// POST /campaigns
export async function createCampaign(input: Partial<Campaign>): Promise<Campaign> {
  return apiFetch<Campaign>('/campaigns', { method: 'POST', body: input });
}

// POST /campaigns/:id/start
export async function startCampaign(id: string): Promise<Campaign> {
  return apiFetch<Campaign>(`/campaigns/${id}/start`, { method: 'POST' });
}

// POST /campaigns/:id/pause
export async function pauseCampaign(id: string): Promise<Campaign> {
  return apiFetch<Campaign>(`/campaigns/${id}/pause`, { method: 'POST' });
}

// POST /campaigns/:id/stop
export async function stopCampaign(id: string): Promise<Campaign> {
  return apiFetch<Campaign>(`/campaigns/${id}/stop`, { method: 'POST' });
}
