import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useDispatch } from 'react-redux';
import { queryKeys } from '../lib/queryKeys';
import {
  addWishlistItem,
  canReviewProduct,
  createOrder,
  getCustomerOrders,
  getProductReviews,
  getWishlist,
  removeWishlistItem,
  saveReview,
  updateCustomerProfile,
} from '../services/storeService';
import { showToast } from '../store/actions';

export function useWishlist(userId) {
  return useQuery({
    queryKey: queryKeys.wishlist,
    queryFn: () => getWishlist(userId),
    enabled: Boolean(userId),
    refetchOnWindowFocus: false,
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

export function useSaveReview(onSaved) {
  const queryClient = useQueryClient();
  const dispatch = useDispatch();
  return useMutation({
    mutationFn: saveReview,
    onSuccess: async (_data, variables) => {
      onSaved?.();
      await queryClient.invalidateQueries({ queryKey: queryKeys.reviews(variables.productId) });
      dispatch(showToast('Your review has been saved.', 'success'));
    },
    onError: (error) => dispatch(showToast(error.message, 'error')),
  });
}

export function useCustomerOrders(userId) {
  return useQuery({
    queryKey: queryKeys.orders.customer(userId),
    queryFn: () => getCustomerOrders(userId),
    enabled: Boolean(userId),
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
