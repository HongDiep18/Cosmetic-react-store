import { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';
import {
  apiLogin,
  apiRegister,
  apiMe,
  apiLogout,
  type LoginRequest,
  type RegisterRequest,
  type User,
} from '../api/auth.api';

type AuthContextValue = {
  user: User | null;
  token: string | null;
  loading: boolean;
  error: string | null;
  login: (payload: LoginRequest) => Promise<void>;
  register: (payload: RegisterRequest) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('access_token'));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // initial load refresh will be placed after refreshUser is declared

  function extractErrorMessage(e: any): string {
    const data = e?.response?.data;
    // FastAPI typical shapes: { detail: string } or { detail: [{ msg, loc, type, ctx? }, ...] }
    const detail = data?.detail ?? data;
    if (Array.isArray(detail)) {
      const msgs = detail
        .map((item: any) => (typeof item?.msg === 'string' ? item.msg : undefined))
        .filter(Boolean);
      if (msgs.length > 0) return msgs.join(', ');
      try {
        return JSON.stringify(detail);
      } catch {
        return 'Có lỗi xảy ra';
      }
    }
    if (typeof detail === 'string') return detail;
    if (typeof data === 'string') return data;
    return 'Có lỗi xảy ra';
  }

  const refreshUser = useCallback(async () => {
    try {
      const me = await apiMe();
      setUser(me);
    } catch {
      localStorage.removeItem('access_token');
      setToken(null);
      setUser(null);
    }
  }, []);

  const login = useCallback(
    async (payload: LoginRequest) => {
      setLoading(true);
      setError(null);
      try {
        const res = await apiLogin(payload);
        const accessToken = res.AccessToken;
        localStorage.setItem('access_token', accessToken);
        setToken(accessToken);
        await refreshUser();
      } catch (e: any) {
        setError(extractErrorMessage(e) || 'Đăng nhập thất bại');
      } finally {
        setLoading(false);
      }
    },
    [refreshUser],
  );

  const register = useCallback(
    async (payload: RegisterRequest) => {
      setLoading(true);
      setError(null);
      try {
        await apiRegister(payload);
        await login({ email: payload.email, password: payload.password });
      } catch (e: any) {
        setError(extractErrorMessage(e) || 'Đăng ký thất bại');
      } finally {
        setLoading(false);
      }
    },
    [login],
  );

  const logout = useCallback(async () => {
    try {
      await apiLogout();
    } catch {
      // ignore
    }
    localStorage.removeItem('access_token');
    setToken(null);
    setUser(null);
  }, []);

  // Initial user fetch when token exists
  useEffect(() => {
    if (token && !user) {
      void refreshUser();
    }
  }, [token, user, refreshUser]);

  const value = useMemo(
    () => ({ user, token, loading, error, login, register, logout, refreshUser }),
    [user, token, loading, error, login, register, logout, refreshUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
