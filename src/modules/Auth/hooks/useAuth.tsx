import { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';
<<<<<<< HEAD

=======
>>>>>>> 782c123db5bae5f89b739cf555c4b8fe561cb9c5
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
<<<<<<< HEAD
  // initial load refresh will be placed after refreshUser is declared

  // function extractErrorMessage(e: any): string {
  //   const data = e?.response?.data;
  //   // FastAPI typical shapes: { detail: string } or { detail: [{ msg, loc, type, ctx? }, ...] }
  //   const detail = data?.detail ?? data;
  //   if (Array.isArray(detail)) {
  //     const msgs = detail
  //       .map((item: any) => (typeof item?.msg === 'string' ? item.msg : undefined))
  //       .filter(Boolean);
  //     if (msgs.length > 0) return msgs.join(', ');
  //     try {
  //       return JSON.stringify(detail);
  //     } catch {
  //       return 'Có lỗi xảy ra';
  //     }
  //   }
  //   if (typeof detail === 'string') return detail;
  //   if (typeof data === 'string') return data;
  //   return 'Có lỗi xảy ra';
  // }

  function extractErrorMessage(e: any): string {
    // 🔍 Không có response (Network lỗi)
    if (e?.code === 'ERR_NETWORK') {
      return 'Không thể kết nối tới máy chủ. Vui lòng kiểm tra lại server.';
    }

    const data = e?.response?.data;
    const status = e?.response?.status;

    // ✅ Ghi log debug (chỉ để dev xem)
    console.log('==> extractErrorMessage raw error:', e);
    console.log('==> data:', data);

    if (!data) {
      return `Lỗi không xác định (status ${status ?? '??'})`;
    }

    // 🔸 Trường hợp FastAPI có 'detail'
    const detail = data?.detail ?? data;

    // Nếu là mảng lỗi validation
    if (Array.isArray(detail)) {
      const msgs = detail.map((item: any) => item.msg || JSON.stringify(item));
      return msgs.join(', ');
    }

    // Nếu là object có trường 'message'
    if (typeof detail === 'object' && detail?.message) {
      return detail.message;
    }

    // Nếu là string đơn giản
    if (typeof detail === 'string') return detail;
    if (typeof data === 'string') return data;

    // 🔻 Cuối cùng, fallback chi tiết hơn
    return `Lỗi không rõ: ${JSON.stringify(data)}`;
=======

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
>>>>>>> 782c123db5bae5f89b739cf555c4b8fe561cb9c5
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

<<<<<<< HEAD
  // const login = useCallback(
  //   async (payload: LoginRequest) => {
  //     setLoading(true);
  //     setError(null);
  //     try {
  //       const res = await apiLogin(payload);
  //       const accessToken = res.AccessToken;
  //       localStorage.setItem('access_token', accessToken);
  //       setToken(accessToken);
  //       await refreshUser();
  //     } catch (e: any) {
  //       setError(extractErrorMessage(e) || 'Đăng nhập thất bại');
  //     } finally {
  //       setLoading(false);
  //     }
  //   },
  //   [refreshUser],
  // );

=======
>>>>>>> 782c123db5bae5f89b739cf555c4b8fe561cb9c5
  const login = useCallback(
    async (payload: LoginRequest) => {
      setLoading(true);
      setError(null);
<<<<<<< HEAD

      console.log('==> [LOGIN] Payload gửi đi:', payload);

      try {
        const res = await apiLogin(payload);
        console.log('==> [LOGIN] API Response:', res);

        const accessToken = res.AccessToken;
        if (!accessToken) {
          console.error('==> [LOGIN] ❌ Không có AccessToken trong phản hồi:', res);
          throw new Error('Phản hồi không hợp lệ từ server (thiếu AccessToken)');
        }

        localStorage.setItem('access_token', accessToken);
        console.log('==> [LOGIN] ✅ Access token đã lưu:', accessToken);

        setToken(accessToken);

        console.log('==> [LOGIN] 📡 Gọi refreshUser để lấy thông tin người dùng...');
        await refreshUser();
        console.log('==> [LOGIN] ✅ refreshUser thành công!');
      } catch (e: any) {
        console.error('==> [LOGIN] ❌ Lỗi khi đăng nhập:', e);

        const msg = extractErrorMessage(e) || 'Đăng nhập thất bại';
        console.log('==> [LOGIN] 📛 Thông báo lỗi hiển thị:', msg);
        setError(msg);
      } finally {
        setLoading(false);
        console.log('==> [LOGIN] 🔁 Kết thúc quá trình đăng nhập (loading = false)');
=======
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
>>>>>>> 782c123db5bae5f89b739cf555c4b8fe561cb9c5
      }
    },
    [refreshUser],
  );

  const register = useCallback(
    async (payload: RegisterRequest) => {
      setLoading(true);
      setError(null);
<<<<<<< HEAD
      console.log('==> Register payload:', payload); // ✅ log dữ liệu gửi đi

      try {
        const res = await apiRegister(payload);
        console.log('==> Register API response:', res); // ✅ log phản hồi backend

        await login({ Email: payload.Email, Password: payload.Password });
        console.log('==> Login after register success'); // ✅ log sau khi login thành công
        setError(null);
        // window.location.hash = '#/auth';
      } catch (e: any) {
        console.error('==> Register error caught:', e); // ✅ log toàn bộ error

        const msg = extractErrorMessage(e) || 'Đăng ký thất bại';
        console.log('==> Extracted error message:', msg); // ✅ log message cuối cùng hiển thị
        setError(msg);
=======
      try {
        await apiRegister(payload);
        await login({ email: payload.email, password: payload.password });
      } catch (e: any) {
        setError(extractErrorMessage(e) || 'Đăng ký thất bại');
>>>>>>> 782c123db5bae5f89b739cf555c4b8fe561cb9c5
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
