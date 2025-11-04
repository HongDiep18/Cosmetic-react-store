import axios from '~/lib/axios';
import type { Delivery, DeliveryStatus } from '~/types/shipper';

const BASE_URL = '/api/shipper';

export const getDeliveries = async () => {
  const response = await axios.get(`${BASE_URL}/deliveries`);
  return response.data;
};

export const getDeliveryById = async (id: string) => {
  const response = await axios.get(`${BASE_URL}/deliveries/${id}`);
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
