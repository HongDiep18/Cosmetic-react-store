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
import { jwtDecode } from 'jwt-decode';
type AuthContextValue = {
  user: User | null;
  token: string | null;
  loading: boolean;
  role: string | null;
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
  const [role, setRole] = useState<string | null>(null);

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

    //  Ghi log debug (chỉ để dev xem)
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
  const login = useCallback(
    async (payload: LoginRequest) => {
      setLoading(true);
      setError(null);
      console.log('==> [LOGIN] Payload gửi đi:', payload);

      try {
        const res = await apiLogin(payload);
        console.log('==> [LOGIN] API Response:', res);

        const accessToken = res.AccessToken;
        if (!accessToken) {
          throw new Error('Phản hồi không hợp lệ từ server (thiếu AccessToken)');
        }

        localStorage.setItem('access_token', accessToken);
        setToken(accessToken);

        // 🔍 Giải mã token để lấy role
        const decoded: any = jwtDecode(accessToken);
        const role = decoded?.role?.toLowerCase();
        setRole(role);
        console.log('==> [LOGIN] Role từ token:', role);

        if (role === 'admin') {
          console.log('==> [LOGIN] 🚀 Chuyển hướng đến /admin/dashboard');
          // navigate("/admin/dashboard");
        } else {
          console.log('==> [LOGIN] 📡 Gọi refreshUser cho user thường...');
          await refreshUser();
          console.log('==> [LOGIN] ✅ refreshUser thành công!');
        }

        console.log('==> [LOGIN]  refreshUser thành công!');
      } catch (e: any) {
        console.error('==> [LOGIN] ❌ Lỗi khi đăng nhập:', e);

        const msg = extractErrorMessage(e) || 'Đăng nhập thất bại';
        console.log('==> [LOGIN] 📛 Thông báo lỗi hiển thị:', msg);
        setError(msg);
      } finally {
        setLoading(false);
        console.log('==> [LOGIN] 🔁 Kết thúc quá trình đăng nhập (loading = false)');
      }
    },
    [refreshUser],
  );

  const register = useCallback(
    async (payload: RegisterRequest) => {
      setLoading(true);
      setError(null);
      console.log('==> Register payload:', payload); //  log dữ liệu gửi đi

      try {
        const res = await apiRegister(payload);
        console.log('==> Register API response:', res); //  log phản hồi backend

        await login({ Email: payload.Email, Password: payload.Password });
        console.log('==> Login after register success'); //  log sau khi login thành công
        setError(null);
        // window.location.hash = '#/auth';
      } catch (e: any) {
        console.error('==> Register error caught:', e); //  log toàn bộ error

        const msg = extractErrorMessage(e) || 'Đăng ký thất bại';
        console.log('==> Extracted error message:', msg); //  log message cuối cùng hiển thị
        setError(msg);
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
    () => ({ user, token, role, loading, error, login, register, logout, refreshUser }),
    [user, token, role, loading, error, login, register, logout, refreshUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
