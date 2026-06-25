import { clearStoredToken, getStoredToken } from '../auth/storage';

const BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:4000';

// Field-level validation errors as returned by the backend's zod handler.
export type FieldErrors = Record<string, string[] | undefined>;

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
    public readonly fieldErrors?: FieldErrors,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

// AuthProvider registers a handler so a 401 anywhere can bounce to /login
// without the client needing to know about the router.
let onUnauthorized: (() => void) | null = null;
export function setUnauthorizedHandler(handler: () => void): void {
  onUnauthorized = handler;
}

interface RequestOptions {
  method?: string;
  body?: unknown;
  // Some endpoints (e.g. budget status) legitimately 404; let callers opt out
  // of throwing so they can render an empty state instead.
  allow404?: boolean;
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, allow404 = false } = options;
  const token = getStoredToken();

  const response = await fetch(`${BASE_URL}${path}`, {
    method,
    headers: {
      ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (response.status === 401) {
    clearStoredToken();
    onUnauthorized?.();
    throw new ApiError(401, 'Your session has expired. Please sign in again.');
  }

  if (response.status === 404 && allow404) {
    throw new ApiError(404, 'Not found');
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const message =
      (data && typeof data.error === 'string' && data.error) || 'Something went wrong';
    throw new ApiError(response.status, message, data?.details as FieldErrors | undefined);
  }

  return data as T;
}
