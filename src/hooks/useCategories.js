import { useQuery } from '@tanstack/react-query';
import { getCategories } from '../services/productService';
import { queryKeys } from '../lib/queryKeys';

export function useCategories() {
  return useQuery({ queryKey: queryKeys.categories, queryFn: getCategories });
}
