import { afterEach, describe, expect, test } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Provider } from 'react-redux';
import { createStore } from 'redux';
import { MemoryRouter } from 'react-router-dom';
import WishlistButton from '../components/WishlistButton';
import { queryKeys } from '../lib/queryKeys';

afterEach(cleanup);

function renderWishlistButton(auth, wishlist = []) {
  const store = createStore((state = { auth }) => state);
  const queryClient = new QueryClient({
    defaultOptions: { queries: { staleTime: Infinity, retry: false } },
  });
  queryClient.setQueryData(queryKeys.wishlist, wishlist);

  return render(
    <Provider store={store}>
      <QueryClientProvider client={queryClient}>
        <MemoryRouter>
          <WishlistButton productId="product-1" />
        </MemoryRouter>
      </QueryClientProvider>
    </Provider>,
  );
}

describe('WishlistButton', () => {
  test('prompts guests to log in to add a product to their wishlist', () => {
    renderWishlistButton({ status: 'guest', user: null, profile: null });

    expect(screen.getByRole('link', { name: 'Add to wishlist' })).toHaveAttribute('href', '/login');
  });

  test('shows the saved state for a product already in the wishlist', () => {
    renderWishlistButton(
      { status: 'customer', user: { id: 'user-1' }, profile: null },
      [{ product_id: 'product-1' }],
    );

    expect(screen.getByRole('button', { name: 'Remove from wishlist' })).toHaveAttribute('aria-pressed', 'true');
  });

  test('shows the save action when the product is not in the wishlist', () => {
    renderWishlistButton(
      { status: 'customer', user: { id: 'user-1' }, profile: null },
      [],
    );

    expect(screen.getByRole('button', { name: 'Add to wishlist' })).toHaveAttribute('aria-pressed', 'false');
  });
});

