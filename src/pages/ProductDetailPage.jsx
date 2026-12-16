import { useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import QueryError from '../components/QueryError';
import Spinner from '../components/Spinner';
import { useAddToCart, useCartItems } from '../hooks/useCart';
import { useProduct, useRelatedProducts } from '../hooks/useProducts';
import ReviewSection from '../components/ReviewSection';
import WishlistButton from '../components/WishlistButton';
import ProductCard from '../components/ProductCard';
import { formatPrice } from '../utils/helpers';

function ProductDetail({ product, returnTo, depth }) {
  const navigate = useNavigate();
  const [selectedImage, setSelectedImage] = useState(product.images?.[0] ?? null);
  const [quantity, setQuantity] = useState(1);
  const [resultMessage, setResultMessage] = useState('');
  const { data: cartItems = [] } = useCartItems();
  const addMutation = useAddToCart();
  const relatedQuery = useRelatedProducts(product);
  const images = product.images ?? [];
  const stock = Number(product.stock ?? 0);
  const outOfStock = stock <= 0;
  const hasListDepth = Number.isInteger(depth) && depth >= 1;

  function handleBackToProducts(event) {
    if (hasListDepth && (window.history.state?.idx ?? 0) >= depth) {
      event.preventDefault();
      navigate(-depth);
    }
  }

  function handleAddToCart() {
    if (outOfStock || addMutation.isPending) return;
    setResultMessage('');
    const oldQuantity = cartItems.find((item) => item.product_id === product.id)?.quantity ?? 0;
    const expected = Math.min(oldQuantity + quantity, stock);
    addMutation.mutate(
      { product, quantity },
      {
        onSuccess: (actual) => setResultMessage(
          actual < expected
            ? `Only ${actual} available, your cart now has ${actual}.`
            : 'Product added to cart successfully.'
        ),
      }
    );
  }

  return (
    <div className="space-y-6">
      <Link
        to={returnTo}
        onClick={handleBackToProducts}
        className="inline-block text-sm font-medium text-teal-700 hover:underline"
      >
        &larr; Back to products
      </Link>
      <div className="grid gap-8 rounded-lg border border-slate-200 bg-white p-5 md:grid-cols-2 md:p-8">
        <div className="space-y-3">
          <div className="relative aspect-square overflow-hidden rounded-lg bg-slate-100">
            {selectedImage ? (
              <img src={selectedImage} alt={product.name} fetchPriority="high" className="h-full w-full object-contain p-2" />
            ) : (
              <div className="flex h-full items-center justify-center text-slate-400">No image available</div>
            )}
            {product.is_featured && (
              <span className="absolute left-3 top-3 rounded bg-teal-700 px-3 py-1 text-xs font-medium text-white">Featured</span>
            )}
          </div>
          <div className="grid grid-cols-4 gap-2">
            {Array.from({ length: 4 }, (_, index) => images[index] ?? null).map((url, index) => (
              url ? (
                <button
                  key={`${url}-${index}`}
                  type="button"
                  aria-label={`Show image ${index + 1}`}
                  aria-pressed={selectedImage === url}
                  onClick={() => setSelectedImage(url)}
                  className={`aspect-square overflow-hidden rounded-lg border-2 ${selectedImage === url ? 'border-teal-700' : 'border-transparent'}`}
                >
                  <img src={url} alt="" loading="lazy" decoding="async" className="h-full w-full object-contain p-1" />
                </button>
              ) : (
                <div key={`empty-${index}`} aria-hidden="true" className="aspect-square" />
              )
            ))}
          </div>
        </div>
        <div className="flex flex-col gap-5">
          <div>
            <p className="mb-2 text-sm text-slate-500">{product.categories?.name ?? 'No category'}</p>
            <h1 className="text-2xl font-semibold md:text-3xl">{product.name}</h1>
          </div>
          <p className="text-2xl font-bold text-teal-700">{formatPrice(product.price)}</p>
          <WishlistButton productId={product.id} />
          <div>
            <h2 className="mb-2 font-semibold">Description</h2>
            <p className="whitespace-pre-line text-sm leading-7 text-slate-600">{product.description || 'No description available.'}</p>
          </div>
          <p className={`text-sm font-medium ${outOfStock ? 'text-red-600' : 'text-green-700'}`}>
            {outOfStock ? 'Out of stock' : `${stock} available in stock`}
          </p>
          {!outOfStock && (
            <>
              <div>
                <h2 className="mb-2 text-sm font-semibold">Quantity</h2>
                <div className="flex items-center gap-3">
                  <button type="button" aria-label="Decrease quantity" onClick={() => setQuantity((value) => Math.max(1, value - 1))} disabled={quantity <= 1} className="flex h-10 w-10 items-center justify-center rounded border border-slate-300 text-lg hover:bg-slate-100 disabled:opacity-40">-</button>
                  <span className="min-w-8 text-center font-semibold">{quantity}</span>
                  <button type="button" aria-label="Increase quantity" onClick={() => setQuantity((value) => Math.min(stock, value + 1))} disabled={quantity >= stock} className="flex h-10 w-10 items-center justify-center rounded border border-slate-300 text-lg hover:bg-slate-100 disabled:opacity-40">+</button>
                </div>
              </div>
              <button
                type="button"
                onClick={handleAddToCart}
                disabled={addMutation.isPending}
                className="w-full rounded-lg bg-teal-700 px-5 py-3 font-medium text-white hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {addMutation.isPending ? 'Adding...' : 'Add to Cart'}
              </button>
              {resultMessage && (
                <p role="status" className="rounded-lg bg-green-50 p-3 text-sm text-green-800">
                  {resultMessage}{' '}
                  <Link to="/cart" className="font-semibold underline">View cart</Link>
                </p>
              )}
            </>
          )}
        </div>
      </div>
      <ReviewSection productId={product.id} />
      {relatedQuery.data?.length > 0 && (
        <section>
          <h2 className="mb-4 text-xl font-semibold">Related products</h2>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {relatedQuery.data.map((related) => (
              <Link
                key={related.id}
                to={`/products/${related.id}`}
                state={hasListDepth ? { from: returnTo, depth: depth + 1 } : { from: returnTo }}
                className="block rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-700"
              >
                <ProductCard product={related} />
              </Link>
            ))}
          </div>
        </section>
      )}
      {relatedQuery.isError && <p role="alert" className="text-sm text-red-700">{relatedQuery.error.message}</p>}
    </div>
  );
}

export default function ProductDetailPage() {
  const { id } = useParams();
  const location = useLocation();
  const returnTo = typeof location.state?.from === 'string' ? location.state.from : '/';
  const depth = location.state?.depth;
  const query = useProduct(id, {
    refetchInterval: 15_000,
    refetchOnWindowFocus: 'always',
  });

  if (query.isPending) return <Spinner label="Loading product..." />;
  if (query.isError) return <QueryError error={query.error} onRetry={query.refetch} />;
  if (!query.data) {
    return (
      <div className="rounded-lg border border-dashed border-slate-300 bg-white py-16 text-center">
        <h1 className="mb-3 text-2xl font-semibold">Product not found</h1>
        <Link to="/" className="font-medium text-teal-700 hover:underline">Back to store</Link>
      </div>
    );
  }
  return <ProductDetail key={query.data.id} product={query.data} returnTo={returnTo} depth={depth} />;
}
