import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import ConfirmDialog from '../../components/ConfirmDialog';
import ProductCard from '../../components/ProductCard';
import QueryError from '../../components/QueryError';
import Spinner from '../../components/Spinner';
import { useAdminProducts, useBulkProductAction, useDeleteProduct } from '../../hooks/useAdminProducts';

function ProductActions({ product }) {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const deleteMutation = useDeleteProduct();

  function handleDelete() {
    setConfirmOpen(false);
    deleteMutation.mutate(product.id);
  }

  return (
    <>
      <div className="flex gap-2">
        <Link to={`/admin/products/${product.id}/edit`} className="flex-1 rounded border border-slate-300 px-3 py-1.5 text-center text-sm font-medium hover:bg-slate-50">Edit</Link>
        <button type="button" onClick={() => setConfirmOpen(true)} disabled={deleteMutation.isPending} className="flex-1 rounded border border-red-200 px-3 py-1.5 text-sm font-medium text-red-700 hover:bg-red-50 disabled:opacity-60">
          {deleteMutation.isPending ? 'Deleting...' : 'Delete'}
        </button>
      </div>
      {deleteMutation.isError && <p role="alert" className="mt-2 text-xs text-red-700">{deleteMutation.error.message}</p>}
      <ConfirmDialog
        open={confirmOpen}
        title="Delete this product?"
        message={`"${product.name}" will be removed from the store. This can't be undone.`}
        onConfirm={handleDelete}
        onCancel={() => setConfirmOpen(false)}
      />
    </>
  );
}

export default function AdminProductsPage() {
  const query = useAdminProducts();
  const bulkMutation = useBulkProductAction();
  const [selectedIds, setSelectedIds] = useState([]);
  const [confirmBulkDelete, setConfirmBulkDelete] = useState(false);
  const selected = useMemo(() => new Set(selectedIds), [selectedIds]);
  if (query.isPending) return <Spinner label="Loading products..." />;
  if (query.isError) return <QueryError error={query.error} onRetry={query.refetch} />;

  const products = query.data ?? [];
  const featured = products.filter((product) => product.is_featured);
  const allSelected = products.length > 0 && selectedIds.length === products.length;

  function toggleProduct(id) {
    setSelectedIds((current) => current.includes(id) ? current.filter((value) => value !== id) : [...current, id]);
  }

  function runBulkAction(action) {
    bulkMutation.mutate({ ids: selectedIds, action }, {
      onSuccess: () => setSelectedIds([]),
    });
  }

  const renderGrid = (items) => (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
      {items.map((product) => (
        <ProductCard key={product.id} product={product} footer={
          <div className="space-y-3">
            <label className="flex items-center gap-2 text-xs font-medium text-slate-600">
              <input type="checkbox" checked={selected.has(product.id)} onChange={() => toggleProduct(product.id)} className="h-4 w-4 accent-teal-700" />
              Select for bulk action
            </label>
            <ProductActions product={product} />
          </div>
        } />
      ))}
    </div>
  );

  return (
    <div className="space-y-10">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Products</h1>
        <Link to="/admin/products/new" className="rounded bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800">Add product</Link>
      </div>
      {products.length > 0 && (
        <section className="flex flex-wrap items-center gap-3 rounded-lg border border-slate-200 bg-white p-4">
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={allSelected} onChange={(event) => setSelectedIds(event.target.checked ? products.map((product) => product.id) : [])} className="h-4 w-4 accent-teal-700" />
            Select all products
          </label>
          <span className="text-sm text-slate-500">{selectedIds.length} selected</span>
          <button type="button" disabled={!selectedIds.length || bulkMutation.isPending} onClick={() => runBulkAction('feature')} className="rounded border border-teal-700 px-3 py-1.5 text-sm font-medium text-teal-800 disabled:opacity-40">Feature selected</button>
          <button type="button" disabled={!selectedIds.length || bulkMutation.isPending} onClick={() => runBulkAction('unfeature')} className="rounded border border-slate-300 px-3 py-1.5 text-sm font-medium disabled:opacity-40">Unfeature selected</button>
          <button type="button" disabled={!selectedIds.length || bulkMutation.isPending} onClick={() => setConfirmBulkDelete(true)} className="rounded border border-red-200 px-3 py-1.5 text-sm font-medium text-red-700 disabled:opacity-40">Delete selected</button>
          {bulkMutation.isError && <p role="alert" className="w-full text-sm text-red-700">{bulkMutation.error.message}</p>}
        </section>
      )}
      {query.isFetching && <p className="text-sm text-slate-500">Refreshing products...</p>}
      {featured.length > 0 && <section><h2 className="mb-4 text-lg font-semibold">Featured products</h2>{renderGrid(featured)}</section>}
      <section>
        <h2 className="mb-4 text-lg font-semibold">All products ({products.length})</h2>
        {products.length === 0 ? (
          <div className="rounded-lg border border-dashed border-slate-300 bg-white py-16 text-center">
            <p className="text-slate-600">You haven't added any products yet.</p>
            <Link to="/admin/products/new" className="mt-3 inline-block text-sm font-medium text-teal-700 hover:underline">Add your first product</Link>
          </div>
        ) : renderGrid(products)}
      </section>
      <ConfirmDialog
        open={confirmBulkDelete}
        title={`Delete ${selectedIds.length} products?`}
        message="The selected products will be removed from the store. This can't be undone."
        onConfirm={() => {
          setConfirmBulkDelete(false);
          runBulkAction('delete');
        }}
        onCancel={() => setConfirmBulkDelete(false)}
      />
    </div>
  );
}
