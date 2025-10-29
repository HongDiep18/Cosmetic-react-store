import axiosInstance from '../../../lib/axios';

export interface ShipmentStatsOut {
  TotalShipments: number;
  Preparing: number;
  Delivering: number;
  Delivered: number;
}

export interface ShipmentCreate {
  OrderID: string;
  ShipperID: string;
  TrackingNumber: string;
  Status: string;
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
}

export interface ShipmentOut {
  ShipmentID: string;
  OrderID: string;
  ShipperID: string;
  ShipperName?: string | null;
  TrackingNumber: string;
  Status: string;
  ShipmentDate: string;
  EstimatedDeliveryDate: string;
  ActualDeliveryDate?: string;
  CreatedAt: string;
  UpdatedAt: string;
}

export interface ShipperOut {
  ShipperID: string;
  AccountID: string;
  FullName: string;
  Phone: string;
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
  const response = await axiosInstance.get('/api/shipments/stats');
  return response.data;
};

// Create a new shipment
export const createShipment = async (data: ShipmentCreate): Promise<ShipmentOut> => {
  const response = await axiosInstance.post('/api/shipments', data);
  return response.data;
};

// Get all shipments
export const getAllShipments = async (): Promise<ShipmentOut[]> => {
  const response = await axiosInstance.get('/api/shipments/list-all');
  return response.data;
};

// Get all shippers
export const getAllShippers = async (): Promise<ShipperOut[]> => {
  const response = await axiosInstance.get('/accountview/shippers');
  return response.data;
};

// Get all orders
export const getAllOrders = async (): Promise<OrderOut[]> => {
  const response = await axiosInstance.get('/api/orders/list-orders');
  return response.data;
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
