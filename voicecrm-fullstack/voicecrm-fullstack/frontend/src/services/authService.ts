import type { User } from '@/types';
import { apiFetch } from './apiClient';

export interface LoginPayload {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface SignupPayload {
  fullName: string;
  companyName: string;
  email: string;
  password: string;
}

// POST /auth/login
export async function login(payload: LoginPayload): Promise<{ user: User; token: string }> {
  const result = await apiFetch<{ user: User; token: string }>('/auth/login', {
    method: 'POST',
    body: { email: payload.email, password: payload.password },
    auth: false,
  });
  localStorage.setItem('voicecrm_token', result.token);
  localStorage.setItem('voicecrm_user', JSON.stringify(result.user));
  return result;
}

// POST /auth/signup
export async function signup(payload: SignupPayload): Promise<{ user: User; token: string }> {
  const result = await apiFetch<{ user: User; token: string }>('/auth/signup', {
    method: 'POST',
    body: payload,
    auth: false,
  });
  localStorage.setItem('voicecrm_token', result.token);
  localStorage.setItem('voicecrm_user', JSON.stringify(result.user));
  return result;
}

// POST /auth/forgot-password
export async function requestPasswordReset(email: string): Promise<{ sent: boolean }> {
  return apiFetch<{ sent: boolean }>('/auth/forgot-password', {
    method: 'POST',
    body: { email },
    auth: false,
  });
}

export function logout(): void {
  localStorage.removeItem('voicecrm_token');
  localStorage.removeItem('voicecrm_user');
}

export function getStoredSession(): { user: User; token: string } | null {
  const token = localStorage.getItem('voicecrm_token');
  const rawUser = localStorage.getItem('voicecrm_user');
  if (!token || !rawUser) return null;
  try {
    return { user: JSON.parse(rawUser) as User, token };
  } catch {
    return null;
  }
}
