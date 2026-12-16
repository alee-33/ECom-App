import { afterEach, describe, expect, test } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import Spinner from '../components/Spinner';

afterEach(cleanup);

describe('Spinner', () => {
  test('shows the provided loading label as a status', () => {
    render(<Spinner label="Loading wishlist..." />);

    expect(screen.getByRole('status')).toHaveTextContent('Loading wishlist...');
  });

  test('uses the default loading label', () => {
    render(<Spinner />);

    expect(screen.getByRole('status')).toHaveTextContent('Loading...');
  });
});
