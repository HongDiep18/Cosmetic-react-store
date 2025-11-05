// src/lib/axios.ts
import axios from 'axios';

console.log('🔍 VITE_API_BASE_URL:', (import.meta as any).env?.VITE_API_BASE_URL);

export const resolvedBaseURL =
  (import.meta as any).env?.VITE_API_BASE_URL ||
  // (typeof window !== 'undefined' ? window.location.origin : undefined) ||
  'http://localhost:8000';

const apiClient = axios.create({
  baseURL: resolvedBaseURL,
  headers: {
    'Content-Type': 'application/json',
    // Authorization: `Bearer ${yourAuthToken}`,
  },
});

// Attach bearer token if available
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token');
  if (token) {
    if (config.headers && typeof (config.headers as any).set === 'function') {
      // AxiosHeaders instance
      (config.headers as any).set('Authorization', `Bearer ${token}`);
    } else {
      // Plain object fallback
      config.headers = { ...(config.headers as any), Authorization: `Bearer ${token}` } as any;
    }
  }
  return config;
});

// Basic 401 handling: clear token and reload to force re-auth
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error?.response?.status === 401) {
      // remove token to avoid further automatic auth attempts
      localStorage.removeItem('access_token');
      // Prevent many requests from causing repeated reloads/navigation.
      // Use sessionStorage flag so we only redirect once per session.
      if (typeof window !== 'undefined') {
        try {
          const alreadyRedirected = sessionStorage.getItem('spa_auth_redirect');
          if (!alreadyRedirected) {
            sessionStorage.setItem('spa_auth_redirect', '1');
            // navigate to the auth route (hash router used in this app)
            window.location.hash = '#/auth';
          }
          // otherwise, do nothing further here to avoid reload loops
        } catch (e) {
          // sessionStorage may be unavailable in some environments; fallback safely
          const currentHash = window.location.hash || '';
          if (!currentHash.includes('#/auth')) {
            window.location.hash = '#/auth';
          }
        }
      }
    }
    // Network error fallback: try host/port variants once
    if (!error.response && error.config) {
      const cfg: any = error.config;
      const currentBase = String(cfg.baseURL || apiClient.defaults.baseURL || '');
      if (!cfg._retryAltBase && currentBase) {
        cfg._retryAltBase = true;
        try {
          const url = new URL(currentBase);
          const candidates: Array<{ host: string; port: string }> = [];
          const hostnames =
            url.hostname === 'localhost'
              ? ['localhost', '127.0.0.1']
              : [url.hostname, 'localhost', '127.0.0.1'];
          const ports = [url.port || '80', '8000', '8001', '8080'];
          for (const h of hostnames) {
            for (const p of ports) {
              candidates.push({ host: h, port: p });
            }
          }
          for (const candidate of candidates) {
            const alt = new URL(currentBase);
            alt.hostname = candidate.host;
            alt.port = candidate.port;
            const altClient = axios.create({ ...apiClient.defaults, baseURL: alt.toString() });
            try {
              return await altClient.request(cfg);
            } catch (e) {
              // try next
            }
          }
        } catch {
          // ignore URL parse errors
        }
      }
    }
    return Promise.reject(error);
  },
);

export default apiClient;
