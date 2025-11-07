import axios from '~/lib/axios';
import { DeliveryStatus } from '~/types/shipper';

const BASE_URL = '/api/shippers';

// Get all deliveries from the shipper endpoint
// API returns array of deliveries directly
export const getDeliveries = async (): Promise<any[]> => {
  try {
    const response = await axios.get(`${BASE_URL}/deliveries`);
    // API returns array of deliveries directly
    if (Array.isArray(response.data)) {
      return response.data;
    }
    // If it returns an object with deliveries array
    if (response.data?.deliveries && Array.isArray(response.data.deliveries)) {
      return response.data.deliveries;
    }
    // If it returns an object with shipments array
    if (response.data?.shipments && Array.isArray(response.data.shipments)) {
      return response.data.shipments;
    }
    return [];
  } catch (error) {
    console.error('Failed to get deliveries list', error);
    throw error;
  }
};

// shipper portal detail (ensures OrderID present)
export const getDeliveryById = async (shipmentId: string) => {
  const response = await axios.get(`/api/shipper-portal/deliveries/${shipmentId}`);
  return response.data;
};

export const updateDeliveryStatus = async (id: string, status: DeliveryStatus) => {
  const response = await axios.patch(`${BASE_URL}/deliveries/${id}/status`, {
    status,
    updateTime: new Date().toISOString(),
    updateBy: 'shipper',
    orderStatus: mapShipmentToOrderStatus(status), // Map shipper status to order status
  });
  return response.data;
};

// Helper function to map shipment status to order status
function mapShipmentToOrderStatus(shipmentStatus: DeliveryStatus) {
  switch (shipmentStatus) {
    case DeliveryStatus.PENDING:
      return 'processing'; // Order is being processed
    case DeliveryStatus.IN_TRANSIT:
      return 'shipping'; // Order is being shipped
    case DeliveryStatus.DELIVERED:
      return 'completed'; // Order is completed
    case DeliveryStatus.FAILED:
      return 'cancelled'; // Order is cancelled/failed
    default:
      return 'processing';
  }
}

export const acceptDelivery = async (id: string) => {
  const response = await axios.post(`${BASE_URL}/deliveries/${id}/accept`);
  return response.data;
};

export const completeDelivery = async (id: string) => {
  const response = await axios.post(`${BASE_URL}/deliveries/${id}/complete`);
  return response.data;
};

// Map DeliveryStatus enum to order Status string expected by orders API
export const mapDeliveryToOrderStatusString = (status: DeliveryStatus): string => {
  switch (status) {
    case DeliveryStatus.DELIVERED:
      return 'Delivered';
    case DeliveryStatus.IN_TRANSIT:
      return 'Shipped';
    case DeliveryStatus.PENDING:
      return 'Processing';
    case DeliveryStatus.FAILED:
      return 'Failed';
    case DeliveryStatus.ACCEPTED:
      return 'Processing';
    default:
      return 'Processing';
  }
};

// Update order status via backend endpoint: PATCH /api/orders/{order_id}/status { Status }
export const updateOrderStatus = async (orderId: string, statusString: string) => {
  const response = await axios.patch(`/api/orders/${orderId}/status`, { Status: statusString });
  return response.data;
};

// Function to subscribe to delivery status updates
export const subscribeToDeliveryUpdates = (onUpdate: (data: any) => void) => {
  const eventSource = new EventSource(`${BASE_URL}/deliveries/updates`);

  eventSource.onmessage = (event) => {
    try {
      const data = JSON.parse(event.data);
      onUpdate(data);
    } catch (error) {
      console.error('Error parsing delivery update:', error);
    }
  };

  // Return cleanup function
  return () => {
    eventSource.close();
  };
};
