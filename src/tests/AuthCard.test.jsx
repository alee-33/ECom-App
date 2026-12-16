import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import AuthCard from '../components/auth/AuthCard';

describe('AuthCard component', () => {
  it('renders the provided title', () => {
    render(<AuthCard title="Login" />);

    expect(
      screen.getByRole('heading', { name: 'Login' })
    ).toBeInTheDocument();
  });

  it('renders the provided children', () => {
    render(
      <AuthCard title="Login">
        <button>Sign In</button>
      </AuthCard>
    );

    expect(
      screen.getByRole('button', { name: 'Sign In' })
    ).toBeInTheDocument();
  });

  it('renders both title and children together', () => {
    render(
      <AuthCard title="Register">
        <p>Create your account</p>
      </AuthCard>
    );

    expect(screen.getByText('Create your account')).toBeInTheDocument();

    expect(
      screen.getByRole('heading', { name: 'Register' })
    ).toBeInTheDocument();
  });
});