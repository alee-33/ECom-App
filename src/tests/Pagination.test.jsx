import { afterEach, describe, expect, test, vi as jest } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Pagination from '../components/Pagination';

afterEach(cleanup);

describe('Pagination', () => {
  test('shows the current page and disables Previous on the first page', () => {
    render(<Pagination page={1} totalPages={3} onPageChange={jest.fn()} />);

    expect(screen.getByText('Page 1 of 3')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Previous' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Next' })).toBeEnabled();
  });

  test('calls onPageChange when navigating to the next page', async () => {
    const user = userEvent.setup();
    const onPageChange = jest.fn();
    render(<Pagination page={2} totalPages={3} onPageChange={onPageChange} />);

    await user.click(screen.getByRole('button', { name: 'Next' }));

    expect(onPageChange).toHaveBeenCalledWith(3);
  });

  test('disables Next on the last page and renders nothing for one page', () => {
    const { rerender } = render(
      <Pagination page={3} totalPages={3} onPageChange={jest.fn()} />,
    );
    expect(screen.getByRole('button', { name: 'Next' })).toBeDisabled();

    rerender(<Pagination page={1} totalPages={1} onPageChange={jest.fn()} />);
    expect(screen.queryByRole('navigation', { name: 'Pagination' })).not.toBeInTheDocument();
  });
});


