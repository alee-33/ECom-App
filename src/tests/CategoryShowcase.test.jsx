import { afterEach, describe, expect, test, vi as jest } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { createStore } from 'redux';
import CategoryShowcase from '../components/CategoryShowcase';
import { filtersReducer } from '../store/filtersReducer';

afterEach(cleanup);

function renderCategoryShowcase(categoryId = '') {
  const store = createStore(filtersReducer);
  const onCategoryChange = jest.fn();
  render(
    <Provider store={store}>
      <CategoryShowcase
        categoryId={categoryId}
        onCategoryChange={onCategoryChange}
        categories={[
          { id: 'category-1', name: 'Shoes', image_url: '/shoes.jpg' },
          { id: 'category-2', name: 'Bags', image_url: null },
        ]}
      />
    </Provider>,
  );
  return onCategoryChange;
}

describe('CategoryShowcase', () => {
  test('renders all categories and marks the active category', () => {
    renderCategoryShowcase('category-1');

    expect(screen.getByRole('heading', { name: 'Shop by Category' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'All' })).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByRole('button', { name: 'Shoes' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'No category image Bags' })).toHaveAttribute('aria-pressed', 'false');
  });

  test('notifies the parent when a category is selected', async () => {
    const user = userEvent.setup();
    const onCategoryChange = renderCategoryShowcase();

    await user.click(screen.getByRole('button', { name: 'Shoes' }));

    expect(onCategoryChange).toHaveBeenCalledWith('category-1');
  });
});
