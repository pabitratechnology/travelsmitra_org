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

export function getStoredRefreshToken(): string | null {
  if (typeof window === 'undefined') return null;
  return window.localStorage.getItem('tm_refresh_token');
}

export function setStoredSession(accessToken: string, refreshToken: string, user: unknown) {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem('tm_access_token', accessToken);
  window.localStorage.setItem('tm_refresh_token', refreshToken);
  window.localStorage.setItem('tm_user', JSON.stringify(user));
  document.cookie = `tm_role=${(user as { role?: string })?.role || ''}; path=/; max-age=2592000; SameSite=Lax`;
  window.dispatchEvent(new Event('tm-auth-change'));
}

export function clearStoredSession() {
  if (typeof window === 'undefined') return;
  window.localStorage.removeItem('tm_access_token');
  window.localStorage.removeItem('tm_refresh_token');
  window.localStorage.removeItem('tm_user');
  document.cookie = 'tm_role=; path=/; max-age=0';
  window.dispatchEvent(new Event('tm-auth-change'));
}

let refreshPromise: Promise<string | null> | null = null;

async function tryRefreshAccessToken(): Promise<string | null> {
  if (typeof window === 'undefined') return null;
  const refreshToken = getStoredRefreshToken();
  if (!refreshToken) return null;

  if (!refreshPromise) {
    refreshPromise = (async () => {
      try {
        const res = await fetch(`${API_BASE}/auth/refresh`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ refreshToken }),
        });
        if (!res.ok) {
          clearStoredSession();
          return null;
        }
        const data = (await res.json()) as {
          accessToken?: string;
          refreshToken?: string;
          user?: unknown;
        };
        if (data?.accessToken && data?.refreshToken) {
          const existingUser = (() => {
            try {
              return JSON.parse(window.localStorage.getItem('tm_user') || 'null');
            } catch {
              return null;
            }
          })();
          setStoredSession(data.accessToken, data.refreshToken, data.user ?? existingUser);
          return data.accessToken;
        }
        return null;
      } catch {
        return null;
      } finally {
        refreshPromise = null;
      }
    })();
  }
  return refreshPromise;
}

export async function apiFetch<T>(
  path: string,
  options: RequestInit & { auth?: boolean } = {},
): Promise<T> {
  const { auth = false, headers, ...rest } = options;
  const token = auth ? getStoredToken() : null;

  const doFetch = (bearer: string | null) =>
    fetch(`${API_BASE}${path}`, {
      ...rest,
      headers: {
        'Content-Type': 'application/json',
        ...(bearer ? { Authorization: `Bearer ${bearer}` } : {}),
        ...headers,
      },
    });

  let res = await doFetch(token);

  if (res.status === 401 && auth) {
    const newToken = await tryRefreshAccessToken();
    if (newToken) {
      res = await doFetch(newToken);
    }
  }

  const payload = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = Array.isArray(payload?.message)
      ? payload.message.join(', ')
      : payload?.message || `Request failed (${res.status})`;
    throw new ApiError(msg, res.status);
  }
  return payload as T;
}
