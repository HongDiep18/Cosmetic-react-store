import { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';
import {
  apiGetCustomers,
  apiGetShippers,
  apiGetAccounts,
  type CustomerResponse,
  type ShipperResponse,
  type AccountResponse,
} from '../api/admin.api';

type AccountsContextValue = {
  customers: AccountResponse[];
  shippers: AccountResponse[];
  loading: boolean;
  error: string | null;
  fetchCustomers: () => Promise<void>;
  fetchShippers: () => Promise<void>;
};

const AccountsContext = createContext<AccountsContextValue | undefined>(undefined);

function extractErrorMessage(e: any): string {
  if (e?.code === 'ERR_NETWORK') return 'Không thể kết nối tới máy chủ.';
  const data = e?.response?.data ?? e?.message;
  if (typeof data === 'string') return data;
  if (data?.detail) return data.detail;
  return 'Lỗi không xác định khi tải dữ liệu.';
}

export function AccountsProvider({ children }: { children: React.ReactNode }) {
  const [customers, setCustomers] = useState<AccountResponse[]>([]);
  const [shippers, setShippers] = useState<AccountResponse[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchCustomers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiGetAccounts();
      setCustomers(res);
    } catch (e: any) {
      console.error('❌ Lỗi tải customers:', e);
      setError(extractErrorMessage(e));
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchShippers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiGetAccounts();
      setShippers(res);
    } catch (e: any) {
      console.error('❌ Lỗi tải shippers:', e);
      setError(extractErrorMessage(e));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // tự động tải khách hàng mặc định khi vào trang
    void fetchCustomers();
  }, [fetchCustomers]);

  const value = useMemo(
    () => ({
      customers,
      shippers,
      loading,
      error,
      fetchCustomers,
      fetchShippers,
    }),
    [customers, shippers, loading, error, fetchCustomers, fetchShippers],
  );

  return <AccountsContext.Provider value={value}>{children}</AccountsContext.Provider>;
}

export function useAccounts() {
  const ctx = useContext(AccountsContext);
  if (!ctx) throw new Error('useAccounts must be used within AccountsProvider');
  return ctx;
}
