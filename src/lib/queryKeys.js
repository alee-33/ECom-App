export const queryKeys = {
  categories: ['categories'],
  products: {
    all: ['products'],
    list: (filters) => ['products', 'list', filters],
    suggestions: (search) => ['products', 'suggestions', search],
    featured: ['products', 'featured'],
    detail: (id) => ['products', 'detail', id],
    admin: ['products', 'admin'],
  },
  cart: ['cart'],
  wishlist: ['wishlist'],
  orders: {
    all: ['orders'],
    customer: ['orders', 'customer'],
    admin: ['orders', 'admin'],
  },
  reviews: (productId) => ['reviews', productId],
  customers: ['customers'],
  dashboard: ['admin', 'dashboard'],
};
