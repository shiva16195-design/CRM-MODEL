import type { TeamMember } from '@/types';
import { apiFetch } from './apiClient';

// GET /team
export async function listTeamMembers(): Promise<TeamMember[]> {
  return apiFetch<TeamMember[]>('/team');
}

// POST /team/invite
export async function inviteTeamMember(email: string, role: TeamMember['role']): Promise<TeamMember> {
  return apiFetch<TeamMember>('/team/invite', { method: 'POST', body: { email, role } });
}
