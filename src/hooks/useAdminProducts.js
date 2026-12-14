import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  addProduct,
  deleteProduct,
  deleteProducts,
  setProductsFeatured,
  updateProduct,
} from '../services/adminService';
import { getProducts } from '../services/productService';
import { queryKeys } from '../lib/queryKeys';

export function useAdminProducts() {
  return useQuery({ queryKey: queryKeys.products.admin, queryFn: getProducts });
}

export function useSaveProduct() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, fields, files, removeUrls }) =>
      id ? updateProduct(id, fields, files, removeUrls) : addProduct(fields, files),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.products.all }),
  });
}

export function useDeleteProduct() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteProduct,
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.products.admin });
      const previous = queryClient.getQueryData(queryKeys.products.admin);
      queryClient.setQueryData(queryKeys.products.admin, (items = []) =>
        items.filter((product) => product.id !== id)
      );
      return { previous };
    },
    onError: (_error, _id, context) => {
      if (context?.previous) queryClient.setQueryData(queryKeys.products.admin, context.previous);
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: queryKeys.products.all }),
  });
}

export function useBulkProductAction() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ ids, action }) => {
      if (action === 'delete') return deleteProducts(ids);
      return setProductsFeatured(ids, action === 'feature');
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.products.all }),
  });
}
