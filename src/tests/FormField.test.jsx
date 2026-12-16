
import { afterEach, describe, test, expect } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import FormField from '../components/FormField';

afterEach(cleanup);

describe('FormField component', () => {
  test('renders the provided label', () => {
    render(<FormField id="email" label="Email" />);

    expect(screen.getByText('Email')).toBeInTheDocument();
  });

  test('renders the input with the correct type', () => {
    render(
      <FormField
        id="email"
        label="Email"
        type="email"
      />
    );

    expect(screen.getByLabelText('Email')).toHaveAttribute('type', 'email');
  });

  test('uses text as the default input type', () => {
    render(<FormField id="name" label="Name" />);

    expect(screen.getByLabelText('Name')).toHaveAttribute('type', 'text');
  });

  test('displays the provided error message', () => {
    render(
      <FormField
        id="email"
        label="Email"
        error="Invalid email address"
      />
    );

    expect(screen.getByText('Invalid email address')).toBeInTheDocument();
  });
});
