import apiClient from '~/lib/axios';

export interface Brand {
  id: string;
  BrandName: string;
  CreatedAt: string;
  UpdatedAt: string;
}

export async function fetchBrands(): Promise<Brand[]> {
  try {
    const { data } = await apiClient.get('/api/brands');
    if (Array.isArray(data)) return data as Brand[];
    return [];
  } catch (e) {
    console.error('❌ Error fetching brands', e);
    return [];
  }
}


