import { keepPreviousData, useInfiniteQuery, useQuery } from '@tanstack/react-query';
import {
  getFeaturedProducts,
  getProductById,
  getProductSuggestions,
  getProductsPage,
  getRelatedProducts,
} from '../services/productService';
import { queryKeys } from '../lib/queryKeys';

export function useProducts(filters) {
  return useInfiniteQuery({
    queryKey: queryKeys.products.list(filters),
    queryFn: ({ pageParam, signal }) => getProductsPage({ ...filters, page: pageParam, signal }),
    initialPageParam: 0,
    getNextPageParam: (lastPage) => lastPage.nextPage,
    placeholderData: keepPreviousData,
  });
} 

export function useProductSuggestions(search) {
  const term = search.trim();
  return useQuery({
    queryKey: queryKeys.products.suggestions(term),
    queryFn: ({ signal }) => getProductSuggestions(term, { signal }),
    enabled: term.length >= 2,
  });
}

export function useFeaturedProducts(enabled = true) {
  return useQuery({
    queryKey: queryKeys.products.featured,
    queryFn: () => getFeaturedProducts(),
    enabled,
  });
}

export function useRelatedProducts(product) {
  return useQuery({
    queryKey: ['products', 'related', product?.id],
    queryFn: () => getRelatedProducts(product),
    enabled: Boolean(product?.id),
  });
}

export function useProduct(id, options = {}) {
  return useQuery({
    ...options,
    queryKey: queryKeys.products.detail(id),
    queryFn: () => getProductById(id),
    enabled: Boolean(id),
  });
}
