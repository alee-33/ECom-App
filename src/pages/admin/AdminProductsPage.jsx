import { useState } from 'react';
import { Link, useFetcher, useLoaderData } from 'react-router-dom';
import ConfirmDialog from '../../components/ConfirmDialog';
import ProductCard from '../../components/ProductCard';
import { getProducts } from '../../services/productService';
import { deleteProduct } from '../../services/adminService';

export async function loader() {
  return getProducts();
}

export async function action({ request }) {
  const formData = await request.formData();
  const id = String(formData.get('id') || '');

  try {
    await deleteProduct(id);
    return { success: true };
  } catch (err) {
    return { error: err.message };
  }
}

function ProductActions({ product }) {
  const fetcher = useFetcher();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const isDeleting = fetcher.state !== 'idle';

  function handleDelete() {
    setConfirmOpen(false);
    fetcher.submit({ id: product.id }, { method: 'post', action: '/admin/products' });
  }

  return (
    <>
      <div className="flex gap-2">
        <Link
          to={`/admin/products/${product.id}/edit`}
          className="flex-1 rounded border border-slate-300 px-3 py-1.5 text-center text-sm font-medium hover:bg-slate-50"
        >
          Edit
        </Link>
        <button
          onClick={() => setConfirmOpen(true)}
          disabled={isDeleting}
          className="flex-1 rounded border border-red-200 px-3 py-1.5 text-sm font-medium text-red-700 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isDeleting ? 'Deleting...' : 'Delete'}
        </button>
      </div>

      {fetcher.data?.error && (
        <p role="alert" className="mt-2 text-xs text-red-700">
          {fetcher.data.error}
        </p>
      )}

      <ConfirmDialog
        open={confirmOpen}
        title="Delete this product?"
        message={`"${product.name}" will be removed from the store, including carts and wishlists. Past orders keep their details. This can't be undone.`}
        onConfirm={handleDelete}
        onCancel={() => setConfirmOpen(false)}
      />
    </>
  );
}

export default function AdminProductsPage() {
  const products = useLoaderData();
  const featured = products.filter((p) => p.is_featured);

  return (
    <div className="space-y-10">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Products</h1>
        <Link
          to="/admin/products/new"
          className="rounded bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800"
        >
          Add product
        </Link>
      </div>

      {featured.length > 0 && (
        <section>
          <h2 className="mb-4 text-lg font-semibold">Featured products</h2>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
            {featured.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                footer={<ProductActions product={product} />}
              />
            ))}
          </div>
        </section>
      )}

      <section>
        <h2 className="mb-4 text-lg font-semibold">All products ({products.length})</h2>

        {products.length === 0 ? (
          <div className="rounded-lg border border-dashed border-slate-300 bg-white py-16 text-center">
            <p className="text-slate-600">You haven't added any products yet.</p>
            <Link
              to="/admin/products/new"
              className="mt-3 inline-block text-sm font-medium text-teal-700 hover:underline"
            >
              Add your first product
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
            {products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                footer={<ProductActions product={product} />}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}