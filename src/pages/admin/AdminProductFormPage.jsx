import { useEffect, useRef, useState } from 'react';
import { Link, redirect, useFetcher, useLoaderData } from 'react-router-dom';
import { getCategories, getProductById } from '../../services/productService';
import { addProduct, updateProduct } from '../../services/adminService';

const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5 MB per image

// This one page is used for BOTH routes:
//   /admin/products/new        -> params.id is undefined  (add)
//   /admin/products/:id/edit   -> params.id is set        (edit)
export async function loader({ params }) {
  const [categories, product] = await Promise.all([
    getCategories(),
    params.id ? getProductById(params.id) : null,
  ]);

  if (params.id && !product) {
    // shows up in ErrorPage as "404 Product not found"
    throw new Response('', { status: 404, statusText: 'Product not found' });
  }

  return { categories, product };
}

// Runs when the form is submitted. Returns { success: true } or { error: '...' },
// which the component reads from fetcher.data. A successful edit redirects to the list.
export async function action({ request, params }) {
  const formData = await request.formData();

  const name = String(formData.get('name') || '').trim();
  const description = String(formData.get('description') || '').trim();
  const priceRaw = String(formData.get('price') || '').trim();
  const stockRaw = String(formData.get('stock') || '').trim();
  const categoryId = String(formData.get('category_id') || '');
  const isFeatured = formData.get('is_featured') === 'on';
  // ticked "Remove" boxes on existing images (edit only)
  const removeUrls = formData.getAll('remove_images').map(String);
  // an empty file input still sends one empty file, so filter those out
  const files = formData.getAll('images').filter((file) => file.size > 0);

  const price = Number(priceRaw);
  const stock = Number(stockRaw);

  if (!name) return { error: 'Enter a product name.' };
  if (priceRaw === '' || Number.isNaN(price) || price < 0) {
    return { error: 'Enter a price of 0 or more.' };
  }
  if (stockRaw === '' || !Number.isInteger(stock) || stock < 0) {
    return { error: 'Stock must be a whole number, 0 or more.' };
  }
  for (const file of files) {
    if (!file.type.startsWith('image/')) return { error: `"${file.name}" is not an image.` };
    if (file.size > MAX_IMAGE_SIZE) return { error: `"${file.name}" is larger than 5 MB.` };
  }

  const fields = {
    name,
    description: description || null,
    price,
    stock,
    category_id: categoryId || null, // '' would break the uuid column
    is_featured: isFeatured,
  };

  try {
    if (params.id) {
      await updateProduct(params.id, fields, files, removeUrls);
      return redirect('/admin/products');
    }
    await addProduct(fields, files);
    return { success: true };
  } catch (err) {
    return { error: err.message };
  }
}

const inputClass =
  'w-full rounded border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-700 focus:outline-none focus:ring-1 focus:ring-teal-700';

// Edit mode: shows the current images, each with a "Remove" checkbox.
// The first image that is NOT being removed gets the "Main" badge, so you can
// see what will become the main image after saving.
function ExistingImages({ images }) {
  const [removed, setRemoved] = useState([]);

  function toggle(url) {
    setRemoved((prev) =>
      prev.includes(url) ? prev.filter((u) => u !== url) : [...prev, url]
    );
  }

  const mainUrl = images.find((url) => !removed.includes(url));

  return (
    <div>
      <p className="mb-2 text-sm font-medium">Current images</p>
      <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
        {images.map((url) => {
          const isRemoved = removed.includes(url);
          return (
            <label key={url} className="block cursor-pointer text-xs">
              <div className="relative">
                <img
                  src={url}
                  alt=""
                  className={`aspect-square w-full rounded border border-slate-200 object-cover ${
                    isRemoved ? 'opacity-40' : ''
                  }`}
                />
                {url === mainUrl && (
                  <span className="absolute left-1 top-1 rounded bg-teal-700 px-1.5 py-0.5 text-[10px] font-medium text-white">
                    Main
                  </span>
                )}
              </div>
              <span className="mt-1 flex items-center gap-1">
                <input
                  type="checkbox"
                  name="remove_images"
                  value={url}
                  checked={isRemoved}
                  onChange={() => toggle(url)}
                  className="accent-red-600"
                />
                Remove
              </span>
            </label>
          );
        })}
      </div>
      <p className="mt-2 text-xs text-slate-500">
        The first image is the main one. If you remove it, the next image becomes the main image.
      </p>
    </div>
  );
}

export default function AdminProductFormPage() {
  const { categories, product } = useLoaderData();
  const isEdit = Boolean(product);

  const fetcher = useFetcher();
  const formRef = useRef(null);

  // 'submitting' while the action runs, 'loading' while the loaders refresh
  const isSaving = fetcher.state !== 'idle';

  // after a successful ADD, clear the form so the next product can be entered
  useEffect(() => {
    if (fetcher.state === 'idle' && fetcher.data?.success) {
      formRef.current?.reset();
    }
  }, [fetcher.state, fetcher.data]);

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-6 text-2xl font-semibold">{isEdit ? 'Edit product' : 'Add product'}</h1>

      {/* key: makes React start a fresh form when you go from one product to another (or to "new") */}
      <fetcher.Form
        key={product?.id ?? 'new'}
        ref={formRef}
        method="post"
        encType="multipart/form-data"
        className="space-y-5 rounded-lg border border-slate-200 bg-white p-6"
      >
        {fetcher.data?.error && (
          <p role="alert" className="rounded bg-red-50 px-3 py-2 text-sm text-red-700">
            {fetcher.data.error}
          </p>
        )}
        {fetcher.data?.success && (
          <p role="status" className="rounded bg-green-50 px-3 py-2 text-sm text-green-700">
            Product added.{' '}
            <Link to="/admin/products" className="font-medium underline">
              View products
            </Link>
          </p>
        )}

        <div>
          <label htmlFor="name" className="mb-1 block text-sm font-medium">
            Name
          </label>
          <input
            id="name"
            name="name"
            type="text"
            required
            defaultValue={product?.name}
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="description" className="mb-1 block text-sm font-medium">
            Description
          </label>
          <textarea
            id="description"
            name="description"
            rows={4}
            defaultValue={product?.description ?? ''}
            className={inputClass}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="price" className="mb-1 block text-sm font-medium">
              Price
            </label>
            <input
              id="price"
              name="price"
              type="number"
              min="0"
              step="0.01"
              required
              defaultValue={product?.price}
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="stock" className="mb-1 block text-sm font-medium">
              Stock
            </label>
            <input
              id="stock"
              name="stock"
              type="number"
              min="0"
              step="1"
              required
              defaultValue={product?.stock ?? 0}
              className={inputClass}
            />
          </div>
        </div>

        <div>
          <label htmlFor="category_id" className="mb-1 block text-sm font-medium">
            Category
          </label>
          {/* the user sees the name, the form sends the id */}
          <select
            id="category_id"
            name="category_id"
            defaultValue={product?.category_id ?? ''}
            className={inputClass}
          >
            <option value="">No category</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
          {categories.length === 0 && (
            <p className="mt-1 text-xs text-slate-500">
              You don't have any categories yet.{' '}
              <Link to="/admin/categories" className="text-teal-700 underline">
                Add one
              </Link>
            </p>
          )}
        </div>

        {/* edit only: existing images (key resets its state when you switch products) */}
        {isEdit && product.images.length > 0 && (
          <ExistingImages key={product.id} images={product.images} />
        )}

        <div>
          <label htmlFor="images" className="mb-1 block text-sm font-medium">
            {isEdit ? 'Add more images' : 'Images'}
          </label>
          <input
            id="images"
            name="images"
            type="file"
            accept="image/*"
            multiple
            className="block w-full text-sm file:mr-3 file:rounded file:border-0 file:bg-slate-100 file:px-3 file:py-2 file:text-sm file:font-medium hover:file:bg-slate-200"
          />
          <p className="mt-1 text-xs text-slate-500">
            Select one or more images, up to 5 MB each. The first image is the main one.
          </p>
        </div>

        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            name="is_featured"
            defaultChecked={product?.is_featured}
            className="h-4 w-4 accent-teal-700"
          />
          Show this product in the featured section
        </label>

        <div className="flex items-center gap-3">
          <button
            type="submit"
            disabled={isSaving}
            className="rounded bg-teal-700 px-5 py-2 text-sm font-medium text-white hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSaving ? 'Saving...' : isEdit ? 'Save changes' : 'Save product'}
          </button>
          {isEdit && (
            <Link to="/admin/products" className="text-sm text-slate-600 hover:underline">
              Cancel
            </Link>
          )}
        </div>
      </fetcher.Form>
    </div>
  );
}