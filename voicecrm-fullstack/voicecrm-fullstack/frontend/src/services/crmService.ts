import type { CRMConnection, CRMProvider } from '@/types';
import { apiFetch } from './apiClient';

// GET /crm/connections
export async function listCrmConnections(): Promise<CRMConnection[]> {
  return apiFetch<CRMConnection[]>('/crm/connections');
}

// POST /crm/connect
export async function connectCrm(provider: CRMProvider): Promise<CRMConnection> {
  return apiFetch<CRMConnection>('/crm/connect', { method: 'POST', body: { provider } });
}

// POST /crm/:provider/disconnect
export async function disconnectCrm(provider: CRMProvider): Promise<CRMConnection> {
  return apiFetch<CRMConnection>(`/crm/${provider}/disconnect`, { method: 'POST' });
}

// POST /crm/:provider/sync
export async function syncCrm(provider: CRMProvider): Promise<CRMConnection> {
  return apiFetch<CRMConnection>(`/crm/${provider}/sync`, { method: 'POST' });
}
