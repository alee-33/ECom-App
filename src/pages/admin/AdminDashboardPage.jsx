import { Link } from 'react-router-dom';
import QueryError from '../../components/QueryError';
import Spinner from '../../components/Spinner';
import { useAdminDashboard } from '../../hooks/useAdminStoreData';
import { formatPrice } from '../../utils/helpers';

export default function AdminDashboardPage() {
  const query = useAdminDashboard();
  if (query.isPending) return <Spinner label="Loading dashboard..." />;
  if (query.isError) return <QueryError error={query.error} onRetry={query.refetch} />;
  const dashboard = query.data;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold">Store dashboard</h1>
        <p className="mt-1 text-sm text-slate-600">Overview of orders and simulated sales.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <article className="rounded-lg border border-slate-200 bg-white p-5">
          <p className="text-sm text-slate-500">Total orders</p>
          <p className="mt-2 text-3xl font-semibold">{dashboard.totalOrders}</p>
          <Link to="/admin/orders" className="mt-3 inline-block text-sm font-medium text-teal-700 hover:underline">Manage orders</Link>
        </article>
        <article className="rounded-lg border border-slate-200 bg-white p-5">
          <p className="text-sm text-slate-500">Revenue (paid, non-cancelled)</p>
          <p className="mt-2 text-3xl font-semibold">{formatPrice(dashboard.totalRevenue)}</p>
        </article>
      </div>
      <section className="rounded-lg border border-slate-200 bg-white p-5">
        <h2 className="mb-4 text-lg font-semibold">Top-selling products</h2>
        {dashboard.topProducts.length ? (
          <ol className="divide-y divide-slate-200">
            {dashboard.topProducts.map((product, index) => (
              <li key={product.name} className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0">
                <span><span className="mr-3 text-slate-400">{index + 1}.</span>{product.name}</span>
                <span className="text-sm font-medium">{product.quantity} sold</span>
              </li>
            ))}
          </ol>
        ) : <p className="text-sm text-slate-500">No completed sales yet.</p>}
      </section>
    </div>
  );
}
