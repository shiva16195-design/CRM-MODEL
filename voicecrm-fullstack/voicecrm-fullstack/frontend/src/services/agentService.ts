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
