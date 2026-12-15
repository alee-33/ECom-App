import { Link, useSearchParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import QueryError from '../../components/QueryError';
import Spinner from '../../components/Spinner';
import { useCustomerOrders } from '../../hooks/useStoreData';
import { formatPrice } from '../../utils/helpers';

const statusClass = {
  pending: 'bg-amber-100 text-amber-800',
  processing: 'bg-blue-100 text-blue-800',
  shipped: 'bg-violet-100 text-violet-800',
  delivered: 'bg-green-100 text-green-800',
  cancelled: 'bg-red-100 text-red-800',
};

export default function OrdersPage() {
  const user = useSelector((state) => state.auth.user);
  const query = useCustomerOrders(user?.id);
  const [params] = useSearchParams();
  const justPlaced = params.has('placed');

  if (query.isPending) return <Spinner label="Loading your orders..." />;
  if (query.isError) return <QueryError error={query.error} onRetry={query.refetch} />;
  const orders = query.data ?? [];

  return (
    <section className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold">Order history</h1>
        {justPlaced && <p role="status" className="mt-3 rounded bg-green-50 p-3 text-sm text-green-800">Your simulated payment was accepted and your order has been placed.</p>}
      </div>
      {orders.length === 0 ? (
        <div className="rounded-lg border border-dashed border-slate-300 bg-white py-14 text-center">
          <p className="text-slate-600">You haven’t placed any orders yet.</p>
          <Link to="/" className="mt-3 inline-block font-medium text-teal-700 hover:underline">Start shopping</Link>
        </div>
      ) : orders.map((order) => (
        <article key={order.id} className="space-y-4 rounded-lg border border-slate-200 bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
            <div><h2 className="font-semibold">Order {order.id.slice(0, 8)}</h2><p className="text-sm text-slate-500">{new Date(order.created_at).toLocaleString()}</p></div>
            <div className="flex items-center gap-3">
              <span className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${statusClass[order.status] ?? 'bg-slate-100 text-slate-700'}`}>
                {order.status === 'delivered' ? 'Received' : order.status}
              </span>
              <strong>{formatPrice(order.total)}</strong>
            </div>
          </div>
          <ul className="space-y-3">
            {(order.order_items ?? []).map((item) => (
              <li key={item.id} className="flex items-center gap-3 text-sm">
                {item.product_image && <img src={item.product_image} alt="" loading="lazy" decoding="async" className="h-12 w-12 rounded object-cover" />}
                <span className="flex-1">{item.product_name} × {item.quantity}</span>
                <span>{formatPrice(Number(item.unit_price) * item.quantity)}</span>
              </li>
            ))}
          </ul>
        </article>
      ))}
    </section>
  );
}
