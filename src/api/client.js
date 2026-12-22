/**
 * Client HTTP minimaliste (fetch) :
 * - jeton d'accès gardé en mémoire uniquement (jamais dans localStorage → protège contre le vol par XSS)
 * - renouvellement automatique via le cookie httpOnly de refresh en cas de 401
 */
export const API_URL = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

let accessToken = null;
let refreshPromise = null;
let onSessionExpired = () => {};

export const tokenStore = {
  set(token) { accessToken = token; },
  clear() { accessToken = null; },
  get() { return accessToken; },
  onExpired(cb) { onSessionExpired = cb; },
};

export class ApiError extends Error {
  constructor(status, body) {
    super(body?.message || `Erreur ${status}`);
    this.status = status;
    this.details = body?.details;
  }
}

async function rawRequest(path, { method = 'GET', body, headers = {}, signal } = {}) {
  const isForm = body instanceof FormData;
  const res = await fetch(`${API_URL}${path}`, {
    method,
    signal,
    credentials: 'include',
    headers: {
      ...(body && !isForm ? { 'Content-Type': 'application/json' } : {}),
      ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      ...headers,
    },
    body: body ? (isForm ? body : JSON.stringify(body)) : undefined,
  });
  return res;
}

export async function refreshSession() {
  if (!refreshPromise) {
    refreshPromise = rawRequest('/api/auth/refresh', { method: 'POST' })
      .then(async (res) => {
        if (!res.ok) throw new ApiError(res.status, await res.json().catch(() => null));
        const data = await res.json();
        accessToken = data.accessToken;
        return data;
      })
      .finally(() => { refreshPromise = null; });
  }
  return refreshPromise;
}

export async function api(path, options = {}) {
  let res = await rawRequest(path, options);

  if (res.status === 401 && path.startsWith('/api/admin') && !options._retry) {
    try {
      await refreshSession();
      res = await rawRequest(path, { ...options, _retry: true });
    } catch {
      accessToken = null;
      onSessionExpired();
    }
  }

  if (res.status === 204) return null;
  const isJson = res.headers.get('content-type')?.includes('application/json');
  const data = isJson ? await res.json() : await res.blob();
  if (!res.ok) throw new ApiError(res.status, isJson ? data : null);
  return data;
}

/** Construit l'URL absolue d'une image (uploads servis par l'API). */
export function mediaUrl(path) {
  if (!path) return '';
  if (/^https?:\/\//.test(path)) return path;
  return path.startsWith('/uploads/') ? `${API_URL}${path}` : path;
}
