// ============================================================
// Real API client — talks to the free local Express backend.
//
// Every other service file calls `apiFetch` instead of the old
// `resolveAfter` mock. Function names/signatures used by pages
// are unchanged, so no component needed to be touched.
// ============================================================

const API_BASE_URL = (import.meta as any).env?.VITE_API_URL || 'http://localhost:4000/api';

export class ApiError extends Error {
  status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.status = status;
  }
}

function getToken(): string | null {
  return localStorage.getItem('voicecrm_token');
}

interface ApiFetchOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';
  body?: unknown;
  query?: Record<string, string | undefined>;
  auth?: boolean; // defaults to true
}

function buildUrl(path: string, query?: Record<string, string | undefined>): string {
  const url = new URL(`${API_BASE_URL}${path}`);
  if (query) {
    Object.entries(query).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') url.searchParams.set(key, value);
    });
  }
  return url.toString();
}

export async function apiFetch<T>(path: string, options: ApiFetchOptions = {}): Promise<T> {
  const { method = 'GET', body, query, auth = true } = options;

  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (auth) {
    const token = getToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  let response: Response;
  try {
    response = await fetch(buildUrl(path, query), {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch (err) {
    throw new ApiError(
      'Could not reach the backend. Make sure the VoiceCRM backend server is running (npm run dev in /backend).',
      0
    );
  }

  if (response.status === 204) {
    return undefined as unknown as T;
  }

  let data: any = null;
  const text = await response.text();
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = null;
    }
  }

  if (!response.ok) {
    throw new ApiError(data?.message || 'Something went wrong.', response.status);
  }

  return data as T;
}

// Kept for compatibility with any lingering imports.
export function resolveAfter<T>(data: T, ms = 0): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(data), ms));
}
