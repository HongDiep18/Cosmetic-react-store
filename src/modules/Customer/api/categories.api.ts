import apiClient from '~/lib/axios';
import type { Category } from '~/data/categories';

export interface CategoryResponse {
  CategoryID: string;
  CategoryName: string;
  Description?: string;
  CreatedAt: string;
  UpdatedAt: string;
}
/**
 * Fetch all categories from API
 */
export const fetchCategories = async (): Promise<Category[]> => {
  try {
    console.log('🔄 Fetching categories from API...');
    let response;
    try {
      response = await apiClient.get<CategoryResponse[]>('/api/categories');
    } catch (error: any) {
      // Nếu 404, thử với trailing slash
      if (error?.response?.status === 404) {
        console.log('🔄 Retrying categories with trailing slash...');
        response = await apiClient.get<CategoryResponse[]>('/api/categories/');
      } else {
        throw error;
      }
    }
    console.log(`✅ Categories loaded: ${response.data.length} items`);
    return response.data;
  } catch (error: any) {
    console.error('❌ Error fetching categories:', error);
    console.error('Error details:', {
      message: error?.message,
      response: error?.response?.data,
      status: error?.response?.status,
      url: error?.config?.url,
    });
    throw error;
  }
};

/**
 * Fetch single category by ID
 */
export const fetchCategoryById = async (categoryId: string): Promise<Category> => {
  try {
    const response = await apiClient.get<CategoryResponse>(`/api/categories/${categoryId}`);
    return response.data;
  } catch (error) {
    console.error(`Error fetching category ${categoryId}:`, error);
    throw error;
  }
};
