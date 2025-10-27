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
  CustomerID: string; // hoặc _id nếu backend trả về _id
  FullName: string;
  Email?: string; // DB hiện không có Email, nên để optional
  Phone?: string;
  Address?: string;
  Status?: string; // có thể là "Hoạt động" / "Vô hiệu hóa"
  TotalOrders?: number; // tổng số đơn hàng, backend có thể tính
  CreatedAt?: string; // ✅ khớp với DB
  UpdatedAt?: string; // ✅ thêm nếu cần
};

export type ShipperResponse = {
  ShipperID: string; // tương ứng _id hoặc ShipperID bạn trả ra từ backend
  FullName: string;
  Email?: string; // có thể không bắt buộc vì DB bạn không thấy email
  Phone?: string;
  VehicleNumber?: string; // nếu có trong DB
  Status?: string; // ví dụ "Hoạt động" / "Vô hiệu hóa"
  TotalDeliveries?: number; // tổng số lần giao hàng
  CreatedAt?: string; // ✅ khớp với DB
  UpdatedAt?: string; // ✅ thêm luôn nếu có thể dùng sau này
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
export async function apiGetCustomers(): Promise<CustomerResponse[]> {
  const res = await apiClient.get('/admin/accountview/customers', {
    headers: getAuthHeaders(),
  });
  return res.data as CustomerResponse[];
}

// ✅ Lấy danh sách shipper
export async function apiGetShippers(): Promise<ShipperResponse[]> {
  const res = await apiClient.get('/admin/accountview/shippers', {
    headers: getAuthHeaders(),
  });
  return res.data as ShipperResponse[];
}

// ✅ Thêm khách hàng
export async function apiCreateCustomer(data: CustomerRequest): Promise<CustomerResponse> {
  const res = await apiClient.post('/admin/accountview/customers', data, {
    headers: getAuthHeaders(),
  });
  return res.data as CustomerResponse;
}

// ✅ Cập nhật khách hàng
export async function apiUpdateCustomer(
  id: string,
  data: Partial<CustomerRequest>,
): Promise<CustomerResponse> {
  const res = await apiClient.patch(`/admin/accountview/customers/${id}`, data, {
    headers: getAuthHeaders(),
  });
  return res.data as CustomerResponse;
}

// ✅ Xóa khách hàng
export async function apiDeleteCustomer(id: string): Promise<{ message: string }> {
  const res = await apiClient.delete(`/admin/accountview/customers/${id}`, {
    headers: getAuthHeaders(),
  });
  return res.data;
}
