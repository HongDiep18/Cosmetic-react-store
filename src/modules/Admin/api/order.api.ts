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
  Status?: string; // "Pending" | "Shipped" | "Delivered" | "Cancelled
  CountItem?: number; // đếm số lượng item đã mua
  CreatedAt?: string;
  UpdatedAt?: string;

  PaymentID?: string;
  PaymentMethod?: string; // "COD" | "BankTransfer" | "MoMo"
};

export async function apiGetOrderList(): Promise<OrderResponse[]> {
  const res = await apiClient.get('/api/orders/list-orders', {
    headers: getAuthHeaders(),
  });
  console.log(res.data);

  return res.data as OrderResponse[];
}
