import { keepPreviousData, useQuery } from '@tanstack/react-query';
import {
  getFeaturedProducts,
  getProductById,
  getProductSuggestions,
  getProductsPage,
  getRelatedProducts,
} from '../services/productService';
import { queryKeys } from '../lib/queryKeys';

export { PAGE_SIZE } from '../services/productService';

export function useProducts(filters, page) {
  return useQuery({
    queryKey: queryKeys.products.list({ ...filters, page }),
    queryFn: async ({ signal }) => ({
      ...(await getProductsPage({ ...filters, page, signal })),
      page,
    }),
    placeholderData: keepPreviousData,
  });
}

export function useProductSuggestions(search) {
  const term = search.trim();
  return useQuery({
    queryKey: queryKeys.products.suggestions(term),
    queryFn: async ({ signal }) => {
      const products = await getProductSuggestions(term, { signal });
      return [...new Map(products.map((product) => [product.name.toLowerCase(), product])).values()]
        .slice(0, 5);
    },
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
