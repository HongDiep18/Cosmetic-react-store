import axiosInstance from '../../../lib/axios';
import type { ShipmentStatus } from '~/types/shipment';

export interface ShipmentStatsOut {
  TotalShipments: number;
  Pending: number;
  Processing: number;
  Shipped: number;
  Delivered: number;
}

export interface ShipmentCreate {
  OrderID: string;
  ShipperID: string;
  TrackingNumber: string;
  Status: ShipmentStatus;
  ShipmentDate?: string;
  EstimatedDeliveryDate: string;
  ActualDeliveryDate?: string;
}

export interface ShipmentUpdate {
  Status?: string;
  TrackingNumber?: string;
  ShipmentDate?: string;
  EstimatedDeliveryDate?: string;
  ActualDeliveryDate?: string;
  ShipperID?: string;
}

export interface ShipmentOut {
  ShipmentID: string;
  OrderID: string;
  ShipperID: string;
  ShipperName?: string | null;
  TrackingNumber: string;
  Status: ShipmentStatus;
  ShipmentDate: string;
  EstimatedDeliveryDate: string;
  ActualDeliveryDate?: string;
  CreatedAt: string;
  UpdatedAt: string;
}

export interface ShipperOut {
  _id: string;
  fullName: string;
  phone: string;
  CreatedAt: string;
  UpdatedAt: string;
}

export interface OrderOut {
  OrderID: string;
  UserID: string;
  ShippingAddress: string;
  OrderDate: string;
  TotalAmount: number;
  Status: string;
  Items: Array<{
    ProductID: string;
    Quantity: number;
    Price: number;
  }>;
  CreatedAt: string;
  UpdatedAt: string;
}

// Get shipment statistics
export const getShipmentStats = async (): Promise<ShipmentStatsOut> => {
  const candidates = [
    'http://localhost:8000/api/shipments/stats',
    'http://localhost:8000/api/shipments/stats/',
    '/api/shipments/stats',
    '/shipments/stats',
    '/api/shipments/stats/',
  ];
  let lastError: any = null;
  for (const url of candidates) {
    try {
      const response = await axiosInstance.get(url);
      console.debug('[shipments.api] GET success:', url);
      return response.data;
    } catch (err: any) {
      lastError = err;
      // try next if 404, otherwise rethrow
      if (err?.response?.status && err.response.status !== 404) throw err;
    }
  }
  // if none succeeded, throw the last error to be handled by caller
  throw lastError || new Error('Could not fetch shipment stats');
};

// Create a new shipment
export const createShipment = async (data: ShipmentCreate): Promise<ShipmentOut> => {
  const response = await axiosInstance.post('/api/shipments', data);
  return response.data;
};

// Get all shipments
export const getAllShipments = async (): Promise<ShipmentOut[]> => {
  try {
    const response = await axiosInstance.get('/api/shipments/list-all');
    console.debug('[shipments.api] GET success:', '/api/shipments/list-all');
    return response.data;
  } catch (err: any) {
    if (err?.response?.status === 404) {
      // Try fallback endpoint
      const response = await axiosInstance.get('/api/shipments');
      return response.data;
    }
    throw err;
  }
};

// Get all shippers
export const getAllShippers = async (): Promise<ShipperOut[]> => {
  const candidates = [
    'http://localhost:8000/api/shippers/list-shippers',
    'http://localhost:8000/api/shippers/list-shippers/',
    '/api/shippers/list-shippers',
    '/shippers/list-shippers',
  ];
  let lastError: any = null;

  for (const url of candidates) {
    try {
      console.debug('[shipments.api] Trying to fetch shippers from:', url);
      const response = await axiosInstance.get(url);
      console.debug('[shipments.api] GET shippers success:', url);
      console.debug('[shipments.api] Response status:', response.status);
      console.debug('[shipments.api] Raw response.data:', response.data);
      console.debug('[shipments.api] response.data type:', typeof response.data);
      console.debug('[shipments.api] response.data isArray:', Array.isArray(response.data));

      // Handle different response formats
      let data: any[] = [];
      if (Array.isArray(response.data)) {
        data = response.data;
      } else if (response.data && Array.isArray(response.data.data)) {
        data = response.data.data;
      } else if (response.data && response.data.value && Array.isArray(response.data.value)) {
        data = response.data.value;
      }

      console.debug('[shipments.api] Processed shippers array with length:', data.length);
      if (data.length > 0) {
        console.debug('[shipments.api] First shipper sample:', JSON.stringify(data[0], null, 2));
      }

      return data;
    } catch (err: any) {
      console.error(`[shipments.api] Failed to fetch from ${url}:`, {
        status: err?.response?.status,
        statusText: err?.response?.statusText,
        data: err?.response?.data,
        message: err?.message,
      });
      lastError = err;
      // Only continue to next URL if it's a 404, otherwise throw immediately
      if (err?.response?.status && err.response.status !== 404) {
        throw err;
      }
    }
  }

  // If we get here, all URLs failed
  const errorMessage =
    lastError?.response?.data?.detail ||
    lastError?.response?.data?.message ||
    lastError?.message ||
    'Could not fetch shippers list';
  console.error('[shipments.api] All URLs failed. Last error:', errorMessage);
  throw new Error(errorMessage);
};

// Get all orders
export const getAllOrders = async (): Promise<OrderOut[]> => {
  // Prefer absolute URL to avoid baseURL misconfiguration issues
  try {
    const resp = await axiosInstance.get('http://localhost:8000/api/orders/list-orders');
    return resp.data && resp.data.value ? resp.data.value : resp.data;
  } catch (err) {
    // fallback to relative path
    const response = await axiosInstance.get('/api/orders/list-orders');
    return response.data && response.data.value ? response.data.value : response.data;
  }
};

// Create a new order
export const createOrder = async (
  data: Omit<OrderOut, 'OrderID' | 'CreatedAt' | 'UpdatedAt'>,
): Promise<OrderOut> => {
  const response = await axiosInstance.post('/api/orders', data);
  return response.data;
};

// Get a specific shipment
export const getShipment = async (id: string): Promise<ShipmentOut> => {
  const response = await axiosInstance.get(`/api/shipments/${id}`);
  return response.data;
};

// Get shipments by order
export const getShipmentsByOrder = async (orderId: string): Promise<ShipmentOut[]> => {
  const response = await axiosInstance.get(`/api/shipments/orders/${orderId}`);
  return response.data;
};

// Get shipments by shipper
export const getShipmentsByShipper = async (shipperId: string): Promise<ShipmentOut[]> => {
  const response = await axiosInstance.get(`/api/shipments/shippers/${shipperId}`);
  return response.data;
};

// Update a shipment
export const updateShipment = async (id: string, data: ShipmentUpdate): Promise<ShipmentOut> => {
  const response = await axiosInstance.patch(`/api/shipments/${id}`, data);
  return response.data;
};

// Delete a shipment
export const deleteShipment = async (id: string): Promise<void> => {
  await axiosInstance.delete(`/api/shipments/${id}`);
};

// Get orders ready for shipment (only Confirmed status)
export const getOrdersReadyForShipment = async (): Promise<OrderOut[]> => {
  try {
    // Fetch orders and filter for Confirmed status only
    const response = await axiosInstance.get('http://localhost:8000/api/orders/ready-for-shipment');
    console.debug('[shipments.api] GET orders ready for shipment:', response.data);

    // Ensure we only return orders with Status = 'Confirmed'
    const orders = Array.isArray(response.data) ? response.data : [];
    const confirmedOrders = orders.filter((order: any) => {
      const status = (order.Status ?? '').toString().trim();
      return status === 'Confirmed';
    });

    console.debug('[shipments.api] Filtered Confirmed orders:', confirmedOrders.length);
    return confirmedOrders;
  } catch (err) {
    console.error('[shipments.api] Failed to get orders ready for shipment:', err);
    throw err;
  }
};
