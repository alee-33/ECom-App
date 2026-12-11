
import { useState } from 'react';
import { Link, useLoaderData, useNavigate } from 'react-router-dom';

import { getProductById } from '../services/productService';
import { useCart } from '../context/CartContext';
import { formatPrice } from '../utils/helpers';

export async function loader({ params }) {
  const product = await getProductById(params.id);

  if (!product) {
    throw new Response('Product not found', { status: 404 });
  }

  return product;
}

export default function ProductDetailPage() {
  const product = useLoaderData();
  const { addToCart } = useCart();
  const navigate = useNavigate();

  const images = product.images ?? [];
  const stock = Number(product.stock ?? 0);

  const [selectedImage, setSelectedImage] = useState(images[0] ?? null);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  const outOfStock = stock <= 0;

  function decreaseQuantity() {
    setQuantity((prev) => Math.max(1, prev - 1));
  }

  function increaseQuantity() {
    setQuantity((prev) => Math.min(stock, prev + 1));
  }

  function handleAddToCart() {
    if (outOfStock || quantity > stock) return;

    addToCart(product, quantity);
    setAdded(true);
  }

  return (
    <div className="space-y-6">

      <Link
        to="/"
        className="inline-block text-sm font-medium text-teal-700 hover:underline"
      >
        &larr; Back to products
      </Link>

      <div className="grid gap-8 rounded-lg border border-slate-200 bg-white p-5 md:grid-cols-2 md:p-8">

      
        <div className="space-y-3">

          <div className="relative aspect-square overflow-hidden rounded-lg bg-slate-100">

            {selectedImage ? (
              <img
                src={selectedImage}
                alt={product.name}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full items-center justify-center text-slate-400">
                No image available
              </div>
            )}

            {product.is_featured && (
              <span className="absolute left-3 top-3 rounded bg-teal-700 px-3 py-1 text-xs font-medium text-white">
                Featured
              </span>
            )}

          </div>

          {images.length > 1 && (
            <div className="grid grid-cols-4 gap-2">

              {images.slice(0, 4).map((url, index) => (
                <button
                  key={`${url}-${index}`}
                  type="button"
                  onClick={() => setSelectedImage(url)}
                  className={`aspect-square overflow-hidden rounded-lg border-2 ${
                    selectedImage === url
                      ? 'border-teal-700'
                      : 'border-transparent'
                  }`}
                >
                  <img
                    src={url}
                    alt={`${product.name} ${index + 1}`}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}

            </div>
          )}

        </div>

        
        <div className="flex flex-col gap-5">

          <div>
            <p className="mb-2 text-sm text-slate-500">
              {product.categories?.name ?? 'No category'}
            </p>

            <h1 className="text-2xl font-semibold md:text-3xl">
              {product.name}
            </h1>
          </div>

          <p className="text-2xl font-bold text-teal-700">
            {formatPrice(product.price)}
          </p>

          <div>
            <h2 className="mb-2 font-semibold">Description</h2>

            <p className="whitespace-pre-line text-sm leading-7 text-slate-600">
              {product.description || 'No description available.'}
            </p>
          </div>

          <div>
            <span
              className={`text-sm font-medium ${
                outOfStock ? 'text-red-600' : 'text-green-700'
              }`}
            >
              {outOfStock ? 'Out of stock' : `${stock} available in stock`}
            </span>
          </div>

          {!outOfStock && (
            <>
              
              <div>
                <h2 className="mb-2 text-sm font-semibold">
                  Quantity
                </h2>

                <div className="flex items-center gap-3">

                  <button
                    type="button"
                    onClick={decreaseQuantity}
                    disabled={quantity <= 1}
                    className="flex h-10 w-10 items-center justify-center rounded border border-slate-300 text-lg hover:bg-slate-100 disabled:opacity-40"
                  >
                    -
                  </button>

                  <span className="min-w-8 text-center font-semibold">
                    {quantity}
                  </span>

                  <button
                    type="button"
                    onClick={increaseQuantity}
                    disabled={quantity >= stock}
                    className="flex h-10 w-10 items-center justify-center rounded border border-slate-300 text-lg hover:bg-slate-100 disabled:opacity-40"
                  >
                    +
                  </button>

                </div>
              </div>

             
              <button
                type="button"
                onClick={handleAddToCart}
                className="w-full rounded-lg bg-teal-700 px-5 py-3 font-medium text-white hover:bg-teal-800"
              >
                Add to Cart
              </button>

              {added && (
                <div className="rounded-lg bg-green-50 p-3 text-sm text-green-800">
                  Product added to cart successfully!

                  <button
                    type="button"
                    onClick={() => navigate('/cart')}
                    className="ml-2 font-semibold underline"
                  >
                    View Cart
                  </button>
                </div>
              )}
            </>
          )}

        </div>

      </div>
    </div>
  );
}
