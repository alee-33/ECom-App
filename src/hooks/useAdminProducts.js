import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  addProduct,
  deleteProduct,
  deleteProducts,
  setProductsFeatured,
  updateProduct,
} from '../services/adminService';
import { getAdminProductsPage, PAGE_SIZE } from '../services/productService';
import { queryKeys } from '../lib/queryKeys';

export { PAGE_SIZE };

export function useAdminProductsPage(filters) {
  return useQuery({
    queryKey: ['products', 'admin', { ...filters, page: filters.page }],
    queryFn: async ({ signal }) => ({
      ...(await getAdminProductsPage({ ...filters, signal })),
      page: filters.page,
    }),
    placeholderData: keepPreviousData,
  });
}

export function useSaveProduct() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, fields, files, removeUrls }) =>
      id ? updateProduct(id, fields, files, removeUrls) : addProduct(fields, files),
    onSettled: () => queryClient.invalidateQueries({ queryKey: queryKeys.products.all }),
  });
}

export function useDeleteProduct() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteProduct,
    onSettled: () => queryClient.invalidateQueries({ queryKey: queryKeys.products.all }),
  });
}

export function useBulkProductAction() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ ids, action }) => {
      if (ids.length > PAGE_SIZE) throw new Error(`Select no more than ${PAGE_SIZE} products.`);
      if (action === 'delete') return deleteProducts(ids);
      return setProductsFeatured(ids, action === 'feature');
    },
    onSuccess: (_data, { action }) => {
      if (action !== 'delete') {
        return queryClient.invalidateQueries({ queryKey: queryKeys.products.all });
      }
    },
    onSettled: (_data, _error, { action }) => {
      if (action === 'delete') {
        return queryClient.invalidateQueries({ queryKey: queryKeys.products.all });
      }
    },
  });
}
