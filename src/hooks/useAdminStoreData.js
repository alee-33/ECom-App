import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  getAdminDashboard,
  getAdminOrders,
  getCustomers,
  setCustomerBlocked,
  updateOrderStatus,
} from '../services/storeService';
import { queryKeys } from '../lib/queryKeys';

export function useAdminOrders() {
  return useQuery({ queryKey: queryKeys.orders.admin, queryFn: getAdminOrders });
}

export function useUpdateOrderStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }) => updateOrderStatus(id, status),
    onSuccess: async (_data, variables) => {
      const invalidations = [
        queryClient.invalidateQueries({ queryKey: queryKeys.orders.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.dashboard }),
      ];
      if (variables.status === 'cancelled') {
        invalidations.push(queryClient.invalidateQueries({ queryKey: queryKeys.products.all }));
      }
      await Promise.all(invalidations);
    },
  });
}

export function useCustomers() {
  return useQuery({ queryKey: queryKeys.customers, queryFn: getCustomers });
}

export function useSetCustomerBlocked() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, isBlocked }) => setCustomerBlocked(id, isBlocked),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.customers }),
  });
}

export function useAdminDashboard() {
  return useQuery({ queryKey: queryKeys.dashboard, queryFn: getAdminDashboard });
}
