import { afterEach, describe, expect, test } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import ForbiddenPage from '../components/ForbiddenPage';

afterEach(cleanup);

describe('ForbiddenPage', () => {
  test('shows the access message and a link back to the store', () => {
    render(
      <MemoryRouter>
        <ForbiddenPage />
      </MemoryRouter>,
    );

    expect(screen.getByRole('heading', { name: "You don't have access to this page" })).toBeInTheDocument();
    expect(screen.getByText('Your account does not have permission to view this page.')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Return to the store' }));
  });
});
