import type { AppNotification } from '@/types';
import { apiFetch } from './apiClient';

// GET /notifications
export async function listNotifications(): Promise<AppNotification[]> {
  return apiFetch<AppNotification[]>('/notifications');
}

// PATCH /notifications/:id/read
export async function markNotificationRead(id: string): Promise<void> {
  return apiFetch<void>(`/notifications/${id}/read`, { method: 'PATCH' });
}

// PATCH /notifications/read-all
export async function markAllNotificationsRead(): Promise<void> {
  return apiFetch<void>('/notifications/read-all', { method: 'PATCH' });
}
