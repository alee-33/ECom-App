import { Link } from 'react-router-dom';
import QueryError from '../components/QueryError';
import Spinner from '../components/Spinner';
import { useCartItems, useRemoveCartItem, useUpdateCartQuantity } from '../hooks/useCart';
import { formatPrice } from '../utils/helpers';

export default function CartPage() {
  const query = useCartItems({ refetchOnMount: 'always' });
  const updateMutation = useUpdateCartQuantity();
  const removeMutation = useRemoveCartItem();

  if (query.isPending) return <Spinner label="Loading your cart..." />;
  if (query.isError) return <QueryError error={query.error} onRetry={query.refetch} />;

  const cart = query.data ?? [];
  const totalItems = cart.reduce((total, item) => total + item.quantity, 0);
  const totalPrice = cart.reduce((total, item) => total + Number(item.products.price) * item.quantity, 0);

  if (cart.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-slate-300 bg-white py-16 text-center">
        <h1 className="mb-2 text-2xl font-semibold">Your Cart is Empty</h1>
        <p className="mb-6 text-slate-500">You haven't added any products to your cart yet.</p>
        <Link to="/" className="inline-block rounded-lg bg-teal-700 px-5 py-2.5 text-sm font-medium text-white hover:bg-teal-800">Continue shopping</Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Shopping Cart</h1>
        <span className="text-sm text-slate-500">{totalItems} items</span>
      </div>
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          {cart.map((item) => {
            const product = item.products;
            const stock = Number(product.stock ?? 0);
            return (
              <div key={item.product_id} className="flex flex-col gap-4 rounded-lg border border-slate-200 bg-white p-4 sm:flex-row">
                <div className="h-24 w-24 shrink-0 overflow-hidden rounded-lg bg-slate-100">
                  {product.images?.[0] ? (
                    <img src={product.images[0]} alt={product.name} loading="lazy" decoding="async" className="h-full w-full object-cover" />
                  ) : <div className="flex h-full items-center justify-center text-xs text-slate-400">No image</div>}
                </div>
                <div className="flex flex-1 flex-col justify-between gap-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h2 className="font-semibold"><Link to={`/products/${product.id}`} className="hover:text-teal-700">{product.name}</Link></h2>
                      <p className="mt-1 text-sm text-slate-500">{formatPrice(product.price)} each</p>
                      {item.quantity > stock && <p className="mt-1 text-sm text-amber-700">Only {stock} left</p>}
                    </div>
                    <button
                      type="button"
                      onClick={() => removeMutation.mutate(item.product_id)}
                      disabled={removeMutation.isPending}
                      className="text-sm font-medium text-red-600 hover:text-red-800 disabled:opacity-50"
                    >Remove</button>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <button type="button" aria-label={`Decrease ${product.name} quantity`} onClick={() => updateMutation.mutate({ productId: item.product_id, quantity: item.quantity - 1 })} disabled={updateMutation.isPending} className="flex h-8 w-8 items-center justify-center rounded border border-slate-300 hover:bg-slate-100 disabled:opacity-40">-</button>
                      <span className="min-w-5 text-center text-sm font-semibold">{item.quantity}</span>
                      <button type="button" aria-label={`Increase ${product.name} quantity`} onClick={() => updateMutation.mutate({ productId: item.product_id, quantity: item.quantity + 1 })} disabled={item.quantity >= stock || updateMutation.isPending} className="flex h-8 w-8 items-center justify-center rounded border border-slate-300 hover:bg-slate-100 disabled:opacity-40">+</button>
                    </div>
                    <span className="font-semibold">{formatPrice(Number(product.price) * item.quantity)}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        <aside className="h-fit rounded-lg border border-slate-200 bg-white p-5">
          <h2 className="mb-5 text-lg font-semibold">Order Summary</h2>
          <div className="flex justify-between border-b border-slate-200 pb-4 text-sm">
            <span className="text-slate-500">Total items</span><span className="font-medium">{totalItems}</span>
          </div>
          <div className="flex justify-between py-4">
            <span className="font-semibold">Total</span><span className="text-xl font-bold text-teal-700">{formatPrice(totalPrice)}</span>
          </div>
          <Link to="/checkout" className="block w-full rounded-lg bg-teal-700 px-4 py-3 text-center font-medium text-white hover:bg-teal-800">Proceed to checkout</Link>
          <Link to="/" className="mt-4 block text-center text-sm font-medium text-teal-700 hover:underline">Continue shopping</Link>
        </aside>
      </div>
    </div>
  );
}
