import { useMutation, useQueryClient } from '@tanstack/react-query';
import { addCategory, updateCategory } from '../services/adminService';
import { queryKeys } from '../lib/queryKeys';

export function useAddCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ name, file }) => addCategory(name, file),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.categories }),
  });
}

export function useUpdateCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, name, imageFile }) => updateCategory(id, name, imageFile),
    onSettled: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.categories }),
        queryClient.invalidateQueries({ queryKey: queryKeys.products.all }),
      ]);
    },
  });
}
