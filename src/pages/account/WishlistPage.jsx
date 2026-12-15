import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import QueryError from '../../components/QueryError';
import Spinner from '../../components/Spinner';
import { useWishlist, useWishlistMutation } from '../../hooks/useStoreData';
import { formatPrice } from '../../utils/helpers';

export default function WishlistPage() {
  const user = useSelector((state) => state.auth.user);
  const query = useWishlist(user?.id);
  const mutation = useWishlistMutation();

  if (query.isPending) return <Spinner label="Loading your wishlist..." />;
  if (query.isError) return <QueryError error={query.error} onRetry={query.refetch} />;
  const items = query.data ?? [];

  return (
    <section className="space-y-5">
      <h1 className="text-2xl font-semibold">Your wishlist</h1>
      {items.length === 0 ? (
        <div className="rounded-lg border border-dashed border-slate-300 bg-white py-14 text-center">
          <p className="text-slate-600">You haven’t saved any products yet.</p>
          <Link to="/" className="mt-3 inline-block font-medium text-teal-700 hover:underline">Browse products</Link>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map(({ product_id: productId, products: product }) => (
            <article key={productId} className="overflow-hidden rounded-lg border border-slate-200 bg-white">
              <Link to={`/products/${productId}`} className="block">
                {product?.images?.[0] ? <img src={product.images[0]} alt={product.name} loading="lazy" decoding="async" className="aspect-square w-full object-cover" /> : <div className="flex aspect-square items-center justify-center bg-slate-100 text-sm text-slate-500">No image</div>}
                <div className="p-4"><h2 className="font-medium">{product?.name ?? 'Product unavailable'}</h2>{product && <p className="mt-1 font-semibold text-teal-700">{formatPrice(product.price)}</p>}</div>
              </Link>
              <div className="px-4 pb-4">
                <button type="button" onClick={() => mutation.mutate({ userId: user.id, productId, shouldAdd: false })} disabled={mutation.isPending} className="text-sm font-medium text-red-700 hover:underline disabled:opacity-60">Remove</button>
              </div>
            </article>
          ))}
        </div>
      )}
      {mutation.isError && <p role="alert" className="text-sm text-red-700">{mutation.error.message}</p>}
    </section>
  );
}
