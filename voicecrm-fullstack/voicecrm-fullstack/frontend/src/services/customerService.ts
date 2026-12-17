import type { Customer, CustomerNote, LeadStatus } from '@/types';
import { apiFetch } from './apiClient';

export interface CustomerFilters {
  search?: string;
  status?: LeadStatus | 'All';
  intent?: string;
  sentiment?: string;
  campaignId?: string;
  agentId?: string;
}

// GET /customers
export async function listCustomers(filters: CustomerFilters = {}): Promise<Customer[]> {
  return apiFetch<Customer[]>('/customers', { query: filters as Record<string, string> });
}

// GET /customers/:id
export async function getCustomer(id: string): Promise<Customer> {
  return apiFetch<Customer>(`/customers/${id}`);
}

// POST /customers
export async function createCustomer(input: Partial<Customer>): Promise<Customer> {
  return apiFetch<Customer>('/customers', { method: 'POST', body: input });
}

// POST /customers/:id/notes
export async function addCustomerNote(customerId: string, content: string, author: string): Promise<CustomerNote> {
  return apiFetch<CustomerNote>(`/customers/${customerId}/notes`, { method: 'POST', body: { content, author } });
}

export interface CustomerImportRow {
  name: string;
  company?: string;
  phone?: string;
  email?: string;
  location?: string;
  status?: string;
  intent?: string;
  sentiment?: string;
}

export async function importCustomers(input: {
  fileName: string;
  mimeType: string;
  fileSize: number;
  agentId: string;
  rows: CustomerImportRow[];
}): Promise<{ imported: number; rejected: number; uploadId: string }> {
  return apiFetch('/customers/import', { method: 'POST', body: input });
}
