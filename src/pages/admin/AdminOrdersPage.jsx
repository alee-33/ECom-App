import { useState } from 'react';
import QueryError from '../../components/QueryError';
import Spinner from '../../components/Spinner';
import { useAdminOrders, useUpdateOrderStatus } from '../../hooks/useAdminStoreData';
import { formatPrice } from '../../utils/helpers';

const statuses = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];

export default function AdminOrdersPage() {
  const query = useAdminOrders();
  const updateStatus = useUpdateOrderStatus();
  const [errorMessage, setErrorMessage] = useState('');
  if (query.isPending) return <Spinner label="Loading orders..." />;
  if (query.isError) return <QueryError error={query.error} onRetry={query.refetch} />;
  const orders = query.data ?? [];

  return (
    <div className="space-y-5">
      <div><h1 className="text-2xl font-semibold">Orders</h1><p className="mt-1 text-sm text-slate-600">{orders.length} total</p></div>
      {errorMessage && <p role="alert" className="rounded bg-red-50 p-3 text-sm text-red-700">{errorMessage}</p>}
      {updateStatus.isError && <p role="alert" className="rounded bg-red-50 p-3 text-sm text-red-700">{updateStatus.error.message}</p>}
      {orders.length === 0 ? <p className="rounded-lg border border-dashed border-slate-300 bg-white p-10 text-center text-slate-600">No orders yet.</p> : orders.map((order) => (
        <article key={order.id} className="space-y-4 rounded-lg border border-slate-200 bg-white p-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h2 className="font-semibold">Order {order.id.slice(0, 8)}</h2>
              <p className="text-sm text-slate-500">{new Date(order.created_at).toLocaleString()}</p>
              <p className="mt-2 text-sm">{order.profiles?.full_name || 'Customer'} · {order.profiles?.email || 'Account unavailable'}</p>
              <p className="mt-1 text-sm text-slate-600">{order.shipping_name} · {order.shipping_phone}<br />{order.shipping_address}, {order.shipping_city}, {order.shipping_postal_code}, {order.shipping_country}</p>
            </div>
            <div className="min-w-40 text-right">
              <p className="text-xl font-semibold">{formatPrice(order.total)}</p>
              <p className="text-xs text-slate-500">Payment: {order.payment_status} ·•••• {order.payment_last4 || '—'}</p>
              <label className="mt-3 block text-left text-xs font-medium text-slate-600">Status
                <select
                  value={order.status}
                  disabled={updateStatus.isPending || order.status === 'cancelled'}
                  onChange={(event) => {
                    setErrorMessage('');
                    updateStatus.mutate({ id: order.id, status: event.target.value }, {
                      onError: (error) => setErrorMessage(error.message),
                    });
                  }}
                  className="mt-1 w-full rounded border border-slate-300 bg-white px-2 py-1.5 text-sm capitalize"
                >
                  {statuses.map((status) => <option key={status} value={status}>{status}</option>)}
                </select>
                {order.status === 'cancelled' && (
                  <span className="mt-1 block text-xs font-normal text-slate-500">
                    Cancelled orders are final; stock has been returned.
                  </span>
                )}
              </label>
            </div>
          </div>
          <ul className="divide-y divide-slate-200 border-t border-slate-200">
            {(order.order_items ?? []).map((item) => <li key={item.id} className="flex justify-between gap-3 py-2 text-sm"><span>{item.product_name} × {item.quantity}</span><span>{formatPrice(item.unit_price * item.quantity)}</span></li>)}
          </ul>
        </article>
      ))}
    </div>
  );
}
