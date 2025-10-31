import apiClient from '~/lib/axios';
import { Product } from '~/types/product';

export async function getProducts(): Promise<Product[]> {
  const res = await apiClient.get('/api/products');
  const data = res.data;
  if (Array.isArray(data)) return data as Product[];
  if (data && Array.isArray(data.data)) return data.data as Product[];
  if (data && Array.isArray(data.items)) return data.items as Product[];
  console.warn('Unexpected products payload shape:', data);
  return [];
}
