import type { AIAgent } from '@/types';
import { apiFetch } from './apiClient';

// GET /agents
export async function listAgents(): Promise<AIAgent[]> {
  return apiFetch<AIAgent[]>('/agents');
}

// GET /agents/:id
export async function getAgent(id: string): Promise<AIAgent> {
  return apiFetch<AIAgent>(`/agents/${id}`);
}

// POST /agents
export async function createAgent(input: Omit<AIAgent, 'id' | 'callsHandled' | 'successRate' | 'createdAt'>): Promise<AIAgent> {
  return apiFetch<AIAgent>('/agents', { method: 'POST', body: input });
}

export async function updateAgent(id: string, input: Partial<AIAgent>): Promise<AIAgent> {
  return apiFetch<AIAgent>(`/agents/${id}`, { method: 'PATCH', body: input });
}

export async function deleteAgent(id: string): Promise<void> {
  return apiFetch<void>(`/agents/${id}`, { method: 'DELETE' });
}

export interface AgentActivity {
  id: string;
  agent_id: string;
  customer_id?: string;
  action: string;
  details: string;
  status: string;
  created_at: string;
}

export async function getAgentActivity(id: string): Promise<AgentActivity[]> {
  return apiFetch<AgentActivity[]>(`/agents/${id}/activity`);
}

export async function processCustomers(id: string, customerIds: string[], uploadId?: string): Promise<{
  processed: number;
  agentName: string;
  nextAction: string;
}> {
  return apiFetch(`/agents/${id}/process`, {
    method: 'POST',
    body: { customerIds, uploadId },
  });
}
