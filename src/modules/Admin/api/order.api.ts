import apiClient from '~/lib/axios';
import { getAuthHeaders } from '~/modules/Admin/api/account.api';

export type OrderResponse = {
  _id: string;
  OrderID: string; // hoặc _id
  UserID?: string;
  UserName?: string;
  ShippingAddress?: string;
  OrderDate?: string;
  TotalAmount?: number;
  Items?: {
    ProductID: string;
    Quantity: number;
    Price: number;
  }[];
  Status?: string; // "Pending" | "Shipped" | "Delivered" | "Cancelled
  CountItem?: number; // đếm số lượng item đã mua
  CreatedAt?: string;
  UpdatedAt?: string;

  PaymentID?: string;
  PaymentMethod?: string; // "COD" | "BankTransfer" | "MoMo"
};

export async function apiGetOrderList(): Promise<OrderResponse[]> {
  const res = await apiClient.get('/api/orders/list-orders-custom', {
    headers: getAuthHeaders(),
  });
  console.log(res.data);

  return res.data as OrderResponse[];
}

export async function apiUpdateOrderStatus(
  orderId: string,
  newStatus: string,
): Promise<OrderResponse> {
  try {
    const res = await apiClient.patch(
      `/api/orders/${orderId}/status`,
      { Status: newStatus },
      { headers: getAuthHeaders() },
    );

    return res.data as OrderResponse;
  } catch (err: any) {
    console.error('❌ Lỗi cập nhật trạng thái:', err.response?.data || err.message);
    throw err;
  }
}
