import { afterEach, describe, expect, test, vi as jest } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import QueryError from '../components/QueryError';

afterEach(cleanup);

describe('QueryError', () => {
  test('shows the error message in an alert', () => {
    render(<QueryError error={new Error('Could not load products.')} onRetry={jest.fn()} />);

    expect(screen.getByRole('alert')).toHaveTextContent('Could not load products.');
  });

  test('uses a fallback message when no error is provided', () => {
    render(<QueryError onRetry={jest.fn()} />);

    expect(screen.getByRole('alert')).toHaveTextContent('Something went wrong.');
  });

  test('calls onRetry when Try again is clicked', async () => {
    const user = userEvent.setup();
    const onRetry = jest.fn();
    render(<QueryError error={new Error('Request failed.')} onRetry={onRetry} />);

    await user.click(screen.getByRole('button', { name: 'Try again' }));

    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
