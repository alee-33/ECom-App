import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useDispatch } from 'react-redux';
import { queryKeys } from '../lib/queryKeys';
import {
  addWishlistItem,
  canReviewProduct,
  createOrder,
  getAdminDashboard,
  getAdminOrders,
  getCustomerOrders,
  getCustomerReview,
  getCustomers,
  getProductReviews,
  getWishlist,
  removeWishlistItem,
  saveReview,
  setCustomerBlocked,
  updateCustomerProfile,
  updateOrderStatus,
} from '../services/storeService';
import { showToast } from '../store/actions';

export function useWishlist(userId) {
  return useQuery({
    queryKey: queryKeys.wishlist,
    queryFn: () => getWishlist(userId),
    enabled: Boolean(userId),
  });
}

export function useWishlistMutation() {
  const queryClient = useQueryClient();
  const dispatch = useDispatch();
  return useMutation({
    mutationFn: ({ userId, productId, shouldAdd }) =>
      shouldAdd ? addWishlistItem(userId, productId) : removeWishlistItem(userId, productId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.wishlist }),
    onError: (error) => dispatch(showToast(error.message, 'error')),
  });
}

export function useProductReviews(productId) {
  return useQuery({
    queryKey: queryKeys.reviews(productId),
    queryFn: () => getProductReviews(productId),
    enabled: Boolean(productId),
  });
}

export function useCanReviewProduct(productId, userId) {
  return useQuery({
    queryKey: ['can-review', productId, userId],
    queryFn: () => canReviewProduct(productId, userId),
    enabled: Boolean(productId && userId),
  });
}

export function useCustomerReview(productId, userId) {
  return useQuery({
    queryKey: ['customer-review', productId, userId],
    queryFn: () => getCustomerReview(productId, userId),
    enabled: Boolean(productId && userId),
  });
}

export function useSaveReview(onSaved) {
  const queryClient = useQueryClient();
  const dispatch = useDispatch();
  return useMutation({
    mutationFn: saveReview,
    onSuccess: async (_data, variables) => {
      onSaved?.();
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.reviews(variables.productId) }),
        queryClient.invalidateQueries({ queryKey: ['customer-review', variables.productId] }),
      ]);
      dispatch(showToast('Your review has been saved.', 'success'));
    },
    onError: (error) => dispatch(showToast(error.message, 'error')),
  });
}

export function useCustomerOrders(userId) {
  return useQuery({
    queryKey: queryKeys.orders.customer,
    queryFn: () => getCustomerOrders(userId),
    enabled: Boolean(userId),
  });
}

export function useAdminOrders() {
  return useQuery({ queryKey: queryKeys.orders.admin, queryFn: getAdminOrders });
}

export function useUpdateOrderStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }) => updateOrderStatus(id, status),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.orders.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.dashboard }),
      ]);
    },
  });
}

export function useCheckout() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createOrder,
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.cart }),
        queryClient.invalidateQueries({ queryKey: queryKeys.orders.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.products.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.dashboard }),
      ]);
    },
  });
}

export function useUpdateProfile() {
  return useMutation({ mutationFn: updateCustomerProfile });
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
