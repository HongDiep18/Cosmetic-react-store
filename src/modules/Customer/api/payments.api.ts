import apiClient from '~/lib/axios';

/* ==== TYPES ==== */
export interface OrderItem {
  ProductID: string;
  Quantity: number;
  Price: number;
}

/** Payload gửi lên khi tạo đơn hàng */
export interface CreateOrderPayload {
  ShippingAddress: string;
  Note?: string;
  Items: OrderItem[];
}

/** Response trả về từ server khi tạo đơn hàng */
export interface OrderResponse {
  _id: string;
  UserID: string;
  Items: OrderItem[];
  ShippingAddress: string;
  Note?: string;
  Status: 'Pending' | 'Confirmed' | 'Shipped' | 'Delivered' | 'Cancelled';
  TotalAmount: number;
  CreatedAt: string;
  UpdatedAt: string;
}

/** Payload gửi lên khi tạo thanh toán */
export interface CreatePaymentPayload {
  OrderID: string;
  PaymentMethod: 'COD' | 'Bank Transfer';
  Amount: number;
}

/** Response trả về sau khi tạo thanh toán */
export interface PaymentResponse {
  PaymentID: string;
  OrderID: string;
  PaymentMethod: 'COD' | 'BankTransfer';
  Amount: number;
  Status: 'Pending' | 'Completed' | 'Failed';
  PaymentDate: Date;
  CreatedAt: string;
  UpdatedAt: string;
}

/* ==== API FUNCTIONS ==== */
export async function createOrder(data: CreateOrderPayload): Promise<OrderResponse> {
  const res = await apiClient.post('/api/orders', data);

  return res.data;
}

export async function createPayment(data: CreatePaymentPayload): Promise<PaymentResponse> {
  const res = await apiClient.post('/api/payments', data);
  console.log('PaymentResponse', res.data);
  return res.data;
}
