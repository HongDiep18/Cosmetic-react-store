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
    const response = await apiClient.get<CategoryResponse[]>('/api/v1/categories');
    return response.data;
  } catch (error) {
    console.error('Error fetching categories:', error);
    throw error;
  }
};

/**
 * Fetch single category by ID
 */
export const fetchCategoryById = async (categoryId: string): Promise<Category> => {
  try {
    const response = await apiClient.get<CategoryResponse>(`/api/v1/categories/${categoryId}`);
    return response.data;
  } catch (error) {
    console.error(`Error fetching category ${categoryId}:`, error);
    throw error;
  }
};
