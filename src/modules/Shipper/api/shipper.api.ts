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

// Get delivery details by OrderID or ShipmentID
// Backend accepts both OrderID and ShipmentID
export const getDeliveryById = async (deliveryId: string) => {
  try {
    const response = await axios.get(`${BASE_URL}/deliveries/${deliveryId}`);
    return response.data;
  } catch (error: any) {
    console.error('Failed to get delivery details:', error);
    throw error;
  }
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
// Using the 6 order statuses: Pending, Confirmed, Processing, Shipped, Delivered, Cancelled
export const mapDeliveryToOrderStatusString = (status: DeliveryStatus): string => {
  switch (status) {
    case DeliveryStatus.DELIVERED:
      return 'Delivered'; // Đã giao
    case DeliveryStatus.IN_TRANSIT:
      return 'Shipped'; // Đã giao cho vận chuyển
    case DeliveryStatus.PENDING:
      return 'Processing'; // Đang xử lý
    case DeliveryStatus.FAILED:
      return 'Cancelled'; // Đã hủy
    case DeliveryStatus.ACCEPTED:
      return 'Processing'; // Đang xử lý
    default:
      return 'Processing';
  }
};

// Update order status via shipper endpoint: PATCH /api/shippers/deliveries/{order_id}/status { status }
export const updateOrderStatus = async (orderId: string, statusString: string) => {
  console.log(
    `📡 Calling PATCH /api/shippers/deliveries/${orderId}/status with status="${statusString}"`,
  );
  try {
    const response = await axios.patch(`${BASE_URL}/deliveries/${orderId}/status`, {
      status: statusString,
    });
    console.log('✅ Response received:', response.data);
    return response.data;
  } catch (error: any) {
    console.error('❌ Error updating order status:', error);
    // If shipper endpoint fails, try the orders endpoint as fallback
    if (error.response?.status === 404 || error.response?.status === 405) {
      console.log('⚠️ Shipper endpoint failed, trying orders endpoint as fallback');
      try {
        const response = await axios.patch(`/api/orders/${orderId}/status`, {
          Status: statusString,
        });
        console.log('✅ Fallback response received:', response.data);
        return response.data;
      } catch (fallbackError: any) {
        console.error('❌ Fallback also failed:', fallbackError);
        throw fallbackError;
      }
    }
    throw error;
  }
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
