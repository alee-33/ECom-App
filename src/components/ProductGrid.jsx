import { memo } from 'react';
import { Link } from 'react-router-dom';
import ProductCard from './ProductCard';

function ProductGrid({ products, returnTo }) {
  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
      {products.map((product) => (
        <Link
          key={product.id}
          to={`/products/${product.id}`}
          state={{ from: returnTo, depth: 1 }}
          className="block rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-700"
        >
          <ProductCard product={product} />
        </Link>
      ))}
    </div>
  );
}

export default memo(ProductGrid);
