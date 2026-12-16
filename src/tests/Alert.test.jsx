
import { afterEach, describe, test, expect } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import Alert from '../components/Alert';

afterEach(cleanup);

describe('Alert component', () => {
  test('renders the provided message', () => {
    render(<Alert>Something went wrong</Alert>);

    expect(screen.getByText('Something went wrong')).toBeInTheDocument();
  });

  test('uses alert role by default', () => {
    render(<Alert>Invalid credentials</Alert>);

    expect(screen.getByRole('alert')).toBeInTheDocument();
  });

  test('uses status role for success messages', () => {
    render(<Alert type="success">Login successful</Alert>);

    expect(screen.getByRole('status')).toBeInTheDocument();
    expect(screen.getByText('Login successful')).toBeInTheDocument();
  });
});
