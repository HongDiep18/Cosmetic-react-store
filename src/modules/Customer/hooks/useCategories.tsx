import { useQuery } from '@tanstack/react-query';
import { fetchCategories, fetchCategoryById } from '../api/categories.api';
import { mockCategories } from '~/data/categories';

/**
 * Hook to fetch all categories from API
 * Falls back to mock data if API fails
 */
export const useCategories = () => {
  return useQuery({
    queryKey: ['categories'],
    queryFn: fetchCategories,
    staleTime: 5 * 60 * 1000, // Cache for 5 minutes
    retry: 2,
    // Use mock data as placeholder while loading
    placeholderData: mockCategories,
  });
};

/**
 * Hook to fetch single category by ID
 */
export const useCategory = (categoryId: string) => {
  return useQuery({
    queryKey: ['category', categoryId],
    queryFn: () => fetchCategoryById(categoryId),
    enabled: !!categoryId,
    staleTime: 5 * 60 * 1000,
  });
};
