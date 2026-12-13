const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export function getStoredToken(): string | null {
  if (typeof window === 'undefined') return null;
  return window.localStorage.getItem('tm_access_token');
}

export function setStoredSession(accessToken: string, refreshToken: string, user: unknown) {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem('tm_access_token', accessToken);
  window.localStorage.setItem('tm_refresh_token', refreshToken);
  window.localStorage.setItem('tm_user', JSON.stringify(user));
  document.cookie = `tm_role=${(user as { role?: string })?.role || ''}; path=/; SameSite=Lax`;
}

export function clearStoredSession() {
  if (typeof window === 'undefined') return;
  window.localStorage.removeItem('tm_access_token');
  window.localStorage.removeItem('tm_refresh_token');
  window.localStorage.removeItem('tm_user');
  document.cookie = 'tm_role=; path=/; max-age=0';
}

export async function apiFetch<T>(
  path: string,
  options: RequestInit & { auth?: boolean } = {},
): Promise<T> {
  const { auth = false, headers, ...rest } = options;
  const token = auth ? getStoredToken() : null;

  const res = await fetch(`${API_BASE}${path}`, {
    ...rest,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
  });

  const payload = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = Array.isArray(payload?.message)
      ? payload.message.join(', ')
      : payload?.message || `Request failed (${res.status})`;
    throw new ApiError(msg, res.status);
  }
  return payload as T;
}
