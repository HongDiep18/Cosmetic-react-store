import axios from '~/lib/axios';
import type { DeliveryStatus } from '~/types/shipper';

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

// Get delivery details by shipment ID
// API endpoint: GET /api/shipper-portal/deliveries/{shipment_id}
// shipment_id can be ShipmentID or TrackingNumber
export const getDeliveryById = async (shipmentId: string) => {
  const response = await axios.get(`/api/shipper-portal/deliveries/${shipmentId}`);
  return response.data;
};

export const updateDeliveryStatus = async (id: string, status: DeliveryStatus) => {
  const response = await axios.patch(`${BASE_URL}/deliveries/${id}/status`, { status });
  return response.data;
};

export const acceptDelivery = async (id: string) => {
  const response = await axios.post(`${BASE_URL}/deliveries/${id}/accept`);
  return response.data;
};

export const completeDelivery = async (id: string) => {
  const response = await axios.post(`${BASE_URL}/deliveries/${id}/complete`);
  return response.data;
};
