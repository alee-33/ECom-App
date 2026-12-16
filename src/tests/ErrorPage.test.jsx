import { afterEach, describe, expect, test } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import ErrorPage from '../components/ErrorPage';

afterEach(cleanup);

describe('ErrorPage', () => {
  test('renders a route error message and retry button', async () => {
    const router = createMemoryRouter(
      [{
        path: '/',
        loader: () => {
          throw new Error('Unable to load products.');
        },
        errorElement: <ErrorPage />,
      }],
      { initialEntries: ['/'] },
    );

    render(<RouterProvider router={router} />);

    expect(await screen.findByRole('heading', { name: "We couldn't load this page" })).toBeInTheDocument();
    expect(screen.getByText('Unable to load products.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument();
  });
});
