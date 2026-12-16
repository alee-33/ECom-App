import { afterEach, describe, expect, test } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import ProductCard from '../components/ProductCard';

afterEach(cleanup);

describe('ProductCard', () => {
  test('shows product details, featured status, and image fallback', () => {
    const product = {
      id: 'product-1',
      name: 'Trail Shoes',
      price: 2500,
      images: [],
      is_featured: true,
    };

    render(<ProductCard product={product} />);

    expect(screen.getByRole('article')).toBeInTheDocument();
    expect(screen.getByText('Trail Shoes')).toBeInTheDocument();
    expect(screen.getByText((text) => text.replace(/\s/g, ' ') === 'PKR 2,500')).toBeInTheDocument();
    expect(screen.getByText('Featured')).toBeInTheDocument();
    expect(screen.getByText('No image available')).toBeInTheDocument();
  });

  test('renders the product image and does not show a Featured badge when not featured', () => {
    render(
      <ProductCard
        product={{
          id: 'product-2',
          name: 'Canvas Bag',
          price: 800,
          images: ['/bag.jpg'],
          is_featured: false,
        }}
      />,
    );

    expect(screen.getByRole('img', { name: 'Canvas Bag' })).toHaveAttribute('src', '/bag.jpg');
    expect(screen.queryByText('Featured')).not.toBeInTheDocument();
  });
});
