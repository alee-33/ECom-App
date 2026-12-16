import { afterEach, describe, expect, test } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import MyHeader from '../components/Header';

afterEach(cleanup);

describe('MyHeader', () => {
  test('renders the store name and tagline', () => {
    render(<MyHeader />);

    expect(screen.getByRole('heading', { name: 'My Store' })).toBeInTheDocument();
    expect(screen.getByText('Bowser products of your choice')).toBeInTheDocument();
  });
});
