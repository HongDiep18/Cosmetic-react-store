// src/api/admin.api.ts
import apiClient from '~/lib/axios';

// -------------------
// 🔹 TYPES
// -------------------

export type CustomerRequest = {
  FullName: string;
  Email: string;
  Phone?: string;
  Address?: string;
  Status?: string;
};

export type ShipperRequest = {
  FullName: string;
  Email: string;
  Phone?: string;
  VehicleNumber?: string;
  Status?: string;
};

export type CustomerResponse = {
  CustomerID: string;
  FullName: string;
  Email?: string;
  Phone?: string;
  Address?: string;
  Status?: string;
  TotalOrders?: number;
  CreatedAt?: string;
  UpdatedAt?: string;
};

export type ShipperResponse = {
  ShipperID: string;
  FullName: string;
  Email?: string;
  Phone?: string;
  VehicleNumber?: string;
  Status?: string;
  TotalDeliveries?: number;
  CreatedAt?: string;
  UpdatedAt?: string;
};

export type AccountResponse = {
  AccountID: string; // hoặc _id
  UserID?: string;
  ShipperID?: string;
  Email: string;
  RoleName: string;
  RoleID: string;
  Status: string;
  FullName: string;
  PasswordHash?: string;
  Phone?: string;
  Address?: string;
  TotalDeliveries?: number;
  TotalOrders?: number;
  CreatedAt?: string;
  UpdatedAt?: string;
};

export type AccountRequest = {
  Email: string;
  Password?: string;
  RoleID?: string;
  Status?: string;
};

// -------------------
// 🔹 API FUNCTIONS
// -------------------

/** Hàm tiện ích: tự động lấy token */
function getAuthHeaders() {
  const token = localStorage.getItem('AccessToken') || localStorage.getItem('access_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

// ✅ Lấy danh sách khách hàng
export async function apiGetCustomers(): Promise<AccountResponse[]> {
  const res = await apiClient.get('/admin/accountview/customers', {
    headers: getAuthHeaders(),
  });
  return res.data as AccountResponse[];
}

// ✅ Lấy danh sách shipper
export async function apiGetShippers(): Promise<ShipperResponse[]> {
  const res = await apiClient.get('/admin/accountview/shippers', {
    headers: getAuthHeaders(),
  });
  return res.data as ShipperResponse[];
}
// -------------------
// 🔹 ACCOUNT APIs
// -------------------

/** Lấy danh sách tất cả account (merge cả user info nếu backend có) */
export async function apiGetAccounts(): Promise<AccountResponse[]> {
  const res = await apiClient.get('/admin/accountview/accounts', {
    headers: getAuthHeaders(),
  });

  return res.data as AccountResponse[];
}

/** Lấy chi tiết 1 account theo ID */
export async function apiGetAccountById(id: string): Promise<AccountResponse> {
  const res = await apiClient.get(`/admin/accountview/accounts/${id}`, {
    headers: getAuthHeaders(),
  });
  return res.data as AccountResponse;
}

/** Tạo mới account (dành cho admin thêm người dùng) */
export async function apiCreateAccount(data: AccountRequest): Promise<AccountResponse> {
  const res = await apiClient.post('/admin/accountview/accounts', data, {
    headers: getAuthHeaders(),
  });
  return res.data as AccountResponse;
}

/** Cập nhật account (trạng thái, role, v.v.) */
export async function apiUpdateAccount(
  id: string,
  data: Partial<AccountRequest>,
): Promise<AccountResponse> {
  const res = await apiClient.patch(`/admin/accountview/accounts/${id}`, data, {
    headers: getAuthHeaders(),
  });
  return res.data as AccountResponse;
}

/** Xóa account */
export async function apiDeleteAccount(id: string): Promise<{ message: string }> {
  const res = await apiClient.delete(`/admin/accountview/accounts/${id}`, {
    headers: getAuthHeaders(),
  });
  return res.data;
}
