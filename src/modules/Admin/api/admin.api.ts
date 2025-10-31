// src/api/admin.api.ts
import apiClient from '~/lib/axios';
import { RegisterRequest } from '~/modules/Auth/api/auth.api';
// -------------------
// 🔹 TYPES
// -------------------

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

// // truyền để tạo account mới
// export type AccountRequest = {
//   Email: string;
//   Password?: string;
//   RoleID?: string;
//   Status?: string;
// };

// -------------------
// 🔹 API FUNCTIONS
// -------------------

/** Hàm tiện ích: tự động lấy token */
function getAuthHeaders() {
  const token = localStorage.getItem('AccessToken') || localStorage.getItem('access_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

// -------------------
// 🔹 ACCOUNT APIs
// -------------------

/** Lấy danh sách tất cả account */
export async function apiGetAccounts(): Promise<AccountResponse[]> {
  const res = await apiClient.get('/admin/accountview/accounts', {
    headers: getAuthHeaders(),
  });

  return res.data as AccountResponse[];
}

// Đăng ký shipper mới
export async function apiRegisterShipper(payload: RegisterRequest) {
  const res = await apiClient.post('/shippers/', payload);
  return res.data;
}

// Cập nhật status của account
export async function apiUpdateAccountStatus(accountId: string, status: string) {
  const res = await apiClient.patch(`/auth/accounts/${accountId}/status`, { status: status });
  return res.data;
}

// Cập nhật thông tin user
export async function apiUpdateUser(
  userId: string,
  data: { FullName?: string; Phone?: string; Address?: string },
) {
  const res = await apiClient.patch(`/users/${userId}`, data);
  return res.data;
}

// Cập nhật thông tin shipper
export async function apiUpdateShipper(
  shipperId: string,
  data: { FullName?: string; Phone?: string },
) {
  const res = await apiClient.patch(`/shippers/${shipperId}`, data);
  return res.data;
}
