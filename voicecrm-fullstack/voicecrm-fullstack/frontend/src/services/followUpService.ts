import type { FollowUp } from '@/types';
import { apiFetch } from './apiClient';

// GET /follow-ups
export async function listFollowUps(): Promise<FollowUp[]> {
  return apiFetch<FollowUp[]>('/follow-ups');
}

// PATCH /follow-ups/:id/status
export async function updateFollowUpStatus(id: string, status: FollowUp['status']): Promise<FollowUp> {
  return apiFetch<FollowUp>(`/follow-ups/${id}/status`, { method: 'PATCH', body: { status } });
}

// PATCH /follow-ups/:id/reschedule
export async function rescheduleFollowUp(id: string, newDate: string): Promise<FollowUp> {
  return apiFetch<FollowUp>(`/follow-ups/${id}/reschedule`, { method: 'PATCH', body: { date: newDate } });
}
