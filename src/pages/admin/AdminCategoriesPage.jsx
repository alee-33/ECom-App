import { useEffect, useRef } from 'react';
import { useFetcher, useLoaderData } from 'react-router-dom';
import { getCategories } from '../../services/productService';
import { addCategory } from '../../services/adminService';

export async function loader() {
  return getCategories();
}

export async function action({ request }) {
  const formData = await request.formData();
  const name = String(formData.get('name') || '').trim();

  if (!name) return { error: 'Enter a category name.' };

  try {
    await addCategory(name);
    return { success: true };
  } catch (err) {
    return { error: err.message };
  }
}

export default function AdminCategoriesPage() {
  const categories = useLoaderData();
  const fetcher = useFetcher();
  const formRef = useRef(null);
  const isSaving = fetcher.state !== 'idle';

  useEffect(() => {
    if (fetcher.state === 'idle' && fetcher.data?.success) {
      formRef.current?.reset();
    }
  }, [fetcher.state, fetcher.data]);

  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <h1 className="text-2xl font-semibold">Categories</h1>

      <fetcher.Form
        ref={formRef}
        method="post"
        className="space-y-3 rounded-lg border border-slate-200 bg-white p-6"
      >
        <label htmlFor="name" className="block text-sm font-medium">
          New category name
        </label>
        <div className="flex gap-3">
          <input
            id="name"
            name="name"
            type="text"
            required
            placeholder="For example, Home & Kitchen"
            className="w-full rounded border border-slate-300 px-3 py-2 text-sm focus:border-teal-700 focus:outline-none focus:ring-1 focus:ring-teal-700"
          />
          <button
            type="submit"
            disabled={isSaving}
            className="shrink-0 rounded bg-teal-700 px-5 py-2 text-sm font-medium text-white hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSaving ? 'Adding...' : 'Add category'}
          </button>
        </div>

        {fetcher.data?.error && (
          <p role="alert" className="text-sm text-red-700">
            {fetcher.data.error}
          </p>
        )}
        {fetcher.data?.success && (
          <p role="status" className="text-sm text-green-700">
            Category added.
          </p>
        )}
      </fetcher.Form>

      <section>
        <h2 className="mb-3 text-lg font-semibold">All categories ({categories.length})</h2>

        {categories.length === 0 ? (
          <p className="rounded-lg border border-dashed border-slate-300 bg-white py-10 text-center text-sm text-slate-600">
            No categories yet. Add your first one above.
          </p>
        ) : (
          <ul className="divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white">
            {categories.map((category) => (
              <li key={category.id} className="flex items-center justify-between px-4 py-3">
                <span className="font-medium">{category.name}</span>
                <span className="text-sm text-slate-500">{category.slug}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}