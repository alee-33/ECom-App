import { afterEach, describe, expect, test } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import ProductSelectionBar from '../components/ProductSelectionBar';

afterEach(cleanup);

function renderSelectionBar(overrides = {}) {
  return render(
    <ProductSelectionBar
      selectedCount={2}
      allSelected={false}
      disabled={false}
      pending={false}
      error=""
      onSelectAll={() => {}}
      onFeature={() => {}}
      onUnfeature={() => {}}
      onDelete={() => {}}
      {...overrides}
    />,
  );
}

describe('ProductSelectionBar', () => {
  test('shows page-scoped selection text and bulk action buttons', () => {
    renderSelectionBar();

    expect(screen.getByRole('checkbox', { name: 'Select all on this page' })).toBeInTheDocument();
    expect(screen.getByText('2 selected on this page')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Feature selected' })).toBeEnabled();
    expect(screen.getByRole('button', { name: 'Unfeature selected' })).toBeEnabled();
    expect(screen.getByRole('button', { name: 'Delete selected' })).toBeEnabled();
  });

  test('shows errors and disables actions while pending', () => {
    renderSelectionBar({ pending: true, error: 'Could not update products.' });

    expect(screen.getByRole('alert')).toHaveTextContent('Could not update products.');
    expect(screen.getByRole('button', { name: 'Feature selected' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Unfeature selected' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Delete selected' })).toBeDisabled();
  });
});

