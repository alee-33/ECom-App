import { afterEach, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Provider } from 'react-redux';
import { createStore } from 'redux';
import { createMemoryRouter, MemoryRouter, RouterProvider } from 'react-router-dom';
import UserMenu from '../components/UserMenu';

const { logoutMutate } = vi.hoisted(() => ({ logoutMutate: vi.fn() }));

vi.mock('../hooks/useAuthMutations', () => ({
  useLogout: () => ({ mutate: logoutMutate, isPending: false }),
}));

afterEach(cleanup);

function renderUserMenu(auth) {
  const store = createStore((state = { auth }) => state);
  const queryClient = new QueryClient();

  return render(
    <Provider store={store}>
      <QueryClientProvider client={queryClient}>
        <MemoryRouter>
          <UserMenu />
        </MemoryRouter>
      </QueryClientProvider>
    </Provider>,
  );
}

describe('UserMenu', () => {
  test('shows login and signup links for a guest', () => {
    renderUserMenu({ status: 'guest', user: null, profile: null });

    expect(screen.getByRole('link', { name: 'Log in' })).toHaveAttribute('href', '/login');
    expect(screen.getByRole('link', { name: 'Sign up' })).toHaveAttribute('href', '/register');
  });

  test('shows the customer name, account link, and logout button', () => {
    renderUserMenu({
      status: 'customer',
      user: { id: 'user-1' },
      profile: { full_name: 'Alex Customer', email: 'alex@example.com' },
    });

    expect(screen.getByText('Alex Customer')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Account' })).toHaveAttribute('href', '/account/profile');
    expect(screen.getByRole('button', { name: 'Log out' })).toBeInTheDocument();
  });

  test('renders nothing while auth status is loading', () => {
    const { container } = renderUserMenu({ status: 'loading', user: null, profile: null });

    expect(container).toBeEmptyDOMElement();
  });

  test('waits for the logout flow to navigate instead of navigating immediately', () => {
    const store = createStore((state = {
      auth: {
        status: 'customer',
        user: { id: 'user-1' },
        profile: { full_name: 'Alex Customer', email: 'alex@example.com' },
      },
    }) => state);
    const router = createMemoryRouter(
      [
        { path: '/previous', element: <p>Previous page</p> },
        { path: '/account', element: <UserMenu /> },
        { path: '/', element: <p>Home page</p> },
      ],
      { initialEntries: ['/previous', '/account'], initialIndex: 1 },
    );

    render(
      <Provider store={store}>
        <QueryClientProvider client={new QueryClient()}>
          <RouterProvider router={router} />
        </QueryClientProvider>
      </Provider>,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Log out' }));
    expect(logoutMutate).toHaveBeenCalledOnce();
    expect(router.state.location.pathname).toBe('/account');
  });
});
