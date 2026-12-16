import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useDispatch } from 'react-redux';
import { addToCart, getCartItems, removeCartItem, updateCartQuantity } from '../services/cartService';
import { queryKeys } from '../lib/queryKeys';
import { showToast } from '../store/actions';

export function useCartItems(options = {}) {
  return useQuery({
    queryKey: queryKeys.cart,
    queryFn: getCartItems,
    ...options,
    refetchOnWindowFocus: false,
  });
}

export function useCartCount() {
  const query = useQuery({
    queryKey: queryKeys.cart,
    queryFn: getCartItems,
    select: (items) => (items ?? []).reduce((total, item) => total + item.quantity, 0),
    refetchOnWindowFocus: false,
  });
  return { ...query, data: query.data ?? 0 };
}



function useCartMutation(mutationFn, optimisticUpdate, onMutationError) {
  const queryClient = useQueryClient();
  const dispatch = useDispatch();

  return useMutation({
    mutationKey: queryKeys.cart,
    mutationFn,
    onMutate: async (variables) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.cart });
      const previous = queryClient.getQueryData(queryKeys.cart) ?? [];
      queryClient.setQueryData(queryKeys.cart, optimisticUpdate(previous, variables));
      return { previous };
    },
    onError: (error, variables, context) => {
      if (context?.previous) queryClient.setQueryData(queryKeys.cart, context.previous);
      dispatch(showToast(error.message, 'error'));
      return onMutationError?.(error, variables, queryClient);
    },
    onSettled: () => {
      if (queryClient.isMutating({ mutationKey: queryKeys.cart }) === 1) {
        return queryClient.invalidateQueries({ queryKey: queryKeys.cart });
      }
      return undefined;
    },
  });
}

export function useAddToCart() {
  return useCartMutation(
    ({ product, quantity }) => addToCart(product.id, quantity),
    (items, { product, quantity }) => {
      const current = items.find((item) => item.product_id === product.id);
      const nextQuantity = Math.min((current?.quantity ?? 0) + quantity, product.stock);
      if (current) {
        return items.map((item) =>
          item.product_id === product.id ? { ...item, quantity: nextQuantity } : item
        );
      }
      if (nextQuantity <= 0) return items;
      return [
        ...items,
        {
          id: `optimistic-${product.id}`,
          product_id: product.id,
          quantity: nextQuantity,
          products: {
            id: product.id,
            name: product.name,
            price: product.price,
            stock: product.stock,
            images: product.images ?? [],
          },
        },
      ];
    },
    (_error, { product }, queryClient) =>
      queryClient.invalidateQueries({ queryKey: queryKeys.products.detail(product.id) })
  );
}

export function useUpdateCartQuantity() {
  return useCartMutation(
    ({ productId, quantity }) => updateCartQuantity(productId, quantity),
    (items, { productId, quantity }) =>
      items
        .map((item) =>
          item.product_id === productId
            ? {
                ...item,
                quantity: Math.min(Math.max(0, quantity), item.products.stock),
              }
            : item
        )
        .filter((item) => item.quantity > 0)
  );
}

export function useRemoveCartItem() {
  return useCartMutation(
    (productId) => removeCartItem(productId),
    (items, productId) => items.filter((item) => item.product_id !== productId)
  );
}


