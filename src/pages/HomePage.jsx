import { useState } from 'react';
import { Link, useLoaderData } from 'react-router-dom';

import ProductCard from '../components/ProductCard';
import MyHeader from '../components/Header';

import {
  getProducts,
  getCategories,
} from '../services/productService';

export async function loader() {
  const [products, categories] = await Promise.all([
    getProducts(),
    getCategories(),
  ]);

  return { products, categories };
}

export default function HomePage() {
  const { products, categories } = useLoaderData();

  const [selectedCategory, setSelectedCategory] = useState('all');

  
  const featuredProducts = products.filter(
    (product) => product.is_featured
  );

  const filteredProducts =
    selectedCategory === 'all'
      ? products
      : products.filter(
          (product) => String(product.category_id) === String(selectedCategory)
        );

 
  function renderProducts(items) {
    return (
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
        {items.map((product) => (
          <Link
            key={product.id}
            to={`/products/${product.id}`}
            className="block rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-700"
          >
            <ProductCard product={product} />
          </Link>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-10">

      <MyHeader />

    
      {featuredProducts.length > 0 && (
        <section>
          <div className="mb-5 flex items-center justify-between">
            <div>
              <p className="mb-1 text-sm font-medium text-teal-700">
                Handpicked for you
              </p>

              <h2 className="text-2xl font-semibold">
                Featured Products
              </h2>
            </div>
          </div>

          {renderProducts(featuredProducts)}
        </section>
      )}

    
      <section>
        <div className="mb-5">
          <p className="mb-1 text-sm font-medium text-teal-700">
            Find what you're looking for
          </p>

          <h2 className="text-2xl font-semibold">
            Shop by Category
          </h2>
        </div>

        <div className="flex flex-wrap gap-3">

          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={`rounded-full border px-5 py-2 text-sm font-medium transition ${
              selectedCategory === 'all'
                ? 'border-teal-700 bg-teal-700 text-white'
                : 'border-slate-300 bg-white text-slate-700 hover:border-teal-700 hover:text-teal-700'
            }`}
          >
            All Products
          </button>

          {categories.map((category) => (
            <button
              key={category.id}
              type="button"
              onClick={() => setSelectedCategory(String(category.id))}
              className={`rounded-full border px-5 py-2 text-sm font-medium transition ${
                selectedCategory === String(category.id)
                  ? 'border-teal-700 bg-teal-700 text-white'
                  : 'border-slate-300 bg-white text-slate-700 hover:border-teal-700 hover:text-teal-700'
              }`}
            >
              {category.name}
            </button>
          ))}

        </div>
      </section>

    
      <section>
        <div className="mb-5 flex items-center justify-between">
          <div>
            <p className="mb-1 text-sm text-slate-500">
              {selectedCategory === 'all'
                ? 'Explore our collection'
                : 'Showing selected category'}
            </p>

            <h2 className="text-2xl font-semibold">
              {selectedCategory === 'all'
                ? 'All Products'
                : categories.find(
                    (category) =>
                      String(category.id) === selectedCategory
                  )?.name ?? 'Products'}
            </h2>
          </div>

          <span className="text-sm text-slate-500">
            {filteredProducts.length} products
          </span>
        </div>

        {filteredProducts.length === 0 ? (
          <div className="rounded-lg border border-dashed border-slate-300 bg-white py-16 text-center">
            <p className="font-medium text-slate-700">
              No products found in this category.
            </p>

            <button
              type="button"
              onClick={() => setSelectedCategory('all')}
              className="mt-3 text-sm font-medium text-teal-700 hover:underline"
            >
              View all products
            </button>
          </div>
        ) : (
          renderProducts(filteredProducts)
        )}

      </section>

    </div>
  );
}
