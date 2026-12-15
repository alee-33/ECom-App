import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import QueryError from '../../components/QueryError';
import Spinner from '../../components/Spinner';
import { useCategories } from '../../hooks/useCategories';
import { useProduct } from '../../hooks/useProducts';
import { useSaveProduct } from '../../hooks/useAdminProducts';

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const inputClass = 'w-full rounded border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-700 focus:outline-none focus:ring-1 focus:ring-teal-700';

function ExistingImages({ images }) {
  const [removed, setRemoved] = useState([]);
  const mainUrl = images.find((url) => !removed.includes(url));

  function toggle(url) {
    setRemoved((current) => current.includes(url) ? current.filter((value) => value !== url) : [...current, url]);
  }

  return (
    <div>
      <p className="mb-2 text-sm font-medium">Current images</p>
      <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
        {images.map((url) => {
          const isRemoved = removed.includes(url);
          return (
            <label key={url} className="block cursor-pointer text-xs">
              <div className="relative">
                <img src={url} alt="" loading="lazy" decoding="async" className={`aspect-square w-full rounded border border-slate-200 object-cover ${isRemoved ? 'opacity-40' : ''}`} />
                {url === mainUrl && <span className="absolute left-1 top-1 rounded bg-teal-700 px-1.5 py-0.5 text-[10px] font-medium text-white">Main</span>}
              </div>
              <span className="mt-1 flex items-center gap-1">
                <input type="checkbox" name="remove_images" value={url} checked={isRemoved} onChange={() => toggle(url)} className="accent-red-600" />
                Remove
              </span>
            </label>
          );
        })}
      </div>
      <p className="mt-2 text-xs text-slate-500">The first image that remains becomes the main image.</p>
    </div>
  );
}

function ProductForm({ product, categories, id }) {
  const formRef = useRef(null);
  const imageInputRef = useRef(null);
  const previewUrlsRef = useRef([]);
  const saveMutation = useSaveProduct();
  const isEdit = Boolean(id);
  const [validationError, setValidationError] = useState('');
  const [saveMessage, setSaveMessage] = useState('');
  const [newImages, setNewImages] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);

  useEffect(() => () => {
    previewUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
  }, []);

  function clearImagePreviews() {
    previewUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
    previewUrlsRef.current = [];
    setImagePreviews([]);
    setNewImages([]);
    if (imageInputRef.current) imageInputRef.current.value = '';
  }

  function handleImageChange(event) {
    const files = Array.from(event.target.files ?? []);
    previewUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
    const urls = files.map((file) => URL.createObjectURL(file));
    previewUrlsRef.current = urls;
    setNewImages(files);
    setImagePreviews(urls);
  }

  function removeNewImage(index) {
    URL.revokeObjectURL(previewUrlsRef.current[index]);
    previewUrlsRef.current = previewUrlsRef.current.filter((_, fileIndex) => fileIndex !== index);
    setImagePreviews((current) => current.filter((_, previewIndex) => previewIndex !== index));
    setNewImages((current) => current.filter((_, fileIndex) => fileIndex !== index));
  }

  function handleSubmit(event) {
    event.preventDefault();
    setValidationError('');
    setSaveMessage('');

    const formData = new FormData(event.currentTarget);
    const name = String(formData.get('name') ?? '').trim();
    const description = String(formData.get('description') ?? '').trim();
    const priceRaw = String(formData.get('price') ?? '').trim();
    const stockRaw = String(formData.get('stock') ?? '').trim();
    const price = Number(priceRaw);
    const stock = Number(stockRaw);
    const files = newImages;
    const removeUrls = formData.getAll('remove_images').map(String);

    if (!name) return setValidationError('Enter a product name.');
    if (!priceRaw || Number.isNaN(price) || price < 0) return setValidationError('Enter a price of 0 or more.');
    if (!stockRaw || !Number.isInteger(stock) || stock < 0) return setValidationError('Stock must be a whole number, 0 or more.');
    for (const file of files) {
      if (!file.type.startsWith('image/')) return setValidationError(`"${file.name}" is not an image.`);
      if (file.size > MAX_IMAGE_SIZE) return setValidationError(`"${file.name}" is larger than 5 MB.`);
    }

    const fields = {
      name,
      description: description || null,
      price,
      stock,
      category_id: String(formData.get('category_id') ?? '') || null,
      is_featured: formData.get('is_featured') === 'on',
    };

    saveMutation.mutate(
      { id, fields, files, removeUrls },
      {
        onSuccess: () => {
          setSaveMessage(isEdit ? 'Product updated.' : 'Product added.');
          clearImagePreviews();
          if (!isEdit) formRef.current?.reset();
        },
      }
    );
  }

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-6 text-2xl font-semibold">{isEdit ? 'Edit product' : 'Add product'}</h1>
      <form key={product?.id ?? 'new'} ref={formRef} onSubmit={handleSubmit} encType="multipart/form-data" className="space-y-5 rounded-lg border border-slate-200 bg-white p-6">
        {validationError && <p role="alert" className="rounded bg-red-50 px-3 py-2 text-sm text-red-700">{validationError}</p>}
        {saveMutation.isError && <p role="alert" className="rounded bg-red-50 px-3 py-2 text-sm text-red-700">{saveMutation.error.message}</p>}
        {saveMessage && (
          <p role="status" className="rounded bg-green-50 px-3 py-2 text-sm text-green-700">
            {saveMessage}{' '}
            <Link to="/admin/products" className="font-medium underline">View products</Link>
          </p>
        )}
        <div>
          <label htmlFor="name" className="mb-1 block text-sm font-medium">Name</label>
          <input id="name" name="name" type="text" required defaultValue={product?.name ?? ''} className={inputClass} />
        </div>
        <div>
          <label htmlFor="description" className="mb-1 block text-sm font-medium">Description</label>
          <textarea id="description" name="description" rows={4} defaultValue={product?.description ?? ''} className={inputClass} />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="price" className="mb-1 block text-sm font-medium">Price</label>
            <input id="price" name="price" type="number" min="0" step="0.01" required defaultValue={product?.price ?? ''} className={inputClass} />
          </div>
          <div>
            <label htmlFor="stock" className="mb-1 block text-sm font-medium">Stock</label>
            <input id="stock" name="stock" type="number" min="0" step="1" required defaultValue={product?.stock ?? 0} className={inputClass} />
          </div>
        </div>
        <div>
          <label htmlFor="category_id" className="mb-1 block text-sm font-medium">Category</label>
          <select id="category_id" name="category_id" defaultValue={product?.category_id ?? ''} className={inputClass}>
            <option value="">No category</option>
            {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
          </select>
          {categories.length === 0 && <p className="mt-1 text-xs text-slate-500">No categories yet. <Link to="/admin/categories" className="text-teal-700 underline">Add one</Link></p>}
        </div>
        {isEdit && (product?.images ?? []).length > 0 && <ExistingImages key={product.id} images={product.images} />}
        <div>
          <label className="mb-1 block text-sm font-medium">{isEdit ? 'Add more images' : 'Images'}</label>
          <div className="flex flex-col items-start justify-between gap-3 rounded-lg border border-dashed border-slate-300 bg-slate-50 p-4 sm:flex-row sm:items-center">
            <div>
              <p className="text-sm font-medium text-slate-800">Choose product images</p>
              <p className="mt-1 text-xs text-slate-500">Select one or more images, up to 5 MB each.</p>
            </div>
            <button
              type="button"
              onClick={() => imageInputRef.current?.click()}
              className="shrink-0 rounded border border-slate-300 bg-white px-4 py-2 text-sm font-medium hover:bg-slate-100"
            >
              Browse images
            </button>
            <input
              ref={imageInputRef}
              id="images"
              name="images"
              type="file"
              accept="image/*"
              multiple
              onChange={handleImageChange}
              className="sr-only"
              aria-label="Choose product images"
            />
          </div>
          <div className="mt-4 min-h-28 rounded-lg border border-slate-200 bg-white p-3">
            {newImages.length > 0 ? (
              <>
                <p className="mb-3 text-xs font-medium text-slate-600">{newImages.length} image{newImages.length === 1 ? '' : 's'} selected</p>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {newImages.map((file, index) => (
                    <div key={`${file.name}-${file.lastModified}-${index}`} className="min-w-0">
                      <div className="relative aspect-square overflow-hidden rounded border border-slate-200 bg-slate-100">
                        <img src={imagePreviews[index]} alt={`Preview of ${file.name}`} className="h-full w-full object-contain p-1" />
                        <button
                          type="button"
                          aria-label={`Remove ${file.name}`}
                          onClick={() => removeNewImage(index)}
                          className="absolute right-1 top-1 rounded bg-white/90 px-2 py-1 text-xs font-medium text-slate-700 shadow hover:bg-white"
                        >
                          Remove
                        </button>
                      </div>
                      <p className="mt-1 truncate text-xs text-slate-600">{file.name}</p>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="flex min-h-20 items-center justify-center text-sm text-slate-400">
                Selected image previews will appear here.
              </div>
            )}
          </div>
          <p className="mt-2 text-xs text-slate-500">The first uploaded image becomes the main image.</p>
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="is_featured" defaultChecked={product?.is_featured ?? false} className="h-4 w-4 accent-teal-700" />
          Show this product in the featured section
        </label>
        <div className="flex items-center gap-3">
          <button type="submit" disabled={saveMutation.isPending} className="rounded bg-teal-700 px-5 py-2 text-sm font-medium text-white hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-60">
            {saveMutation.isPending ? 'Saving...' : isEdit ? 'Save changes' : 'Save product'}
          </button>
          {isEdit && <Link to="/admin/products" className="text-sm text-slate-600 hover:underline">Cancel</Link>}
        </div>
      </form>
    </div>
  );
}

export default function AdminProductFormPage() {
  const { id } = useParams();
  const categoriesQuery = useCategories();
  const productQuery = useProduct(id);

  if (categoriesQuery.isPending || (id && productQuery.isPending)) return <Spinner label="Loading form..." />;
  if (categoriesQuery.isError) return <QueryError error={categoriesQuery.error} onRetry={categoriesQuery.refetch} />;
  if (id && productQuery.isError) return <QueryError error={productQuery.error} onRetry={productQuery.refetch} />;
  if (id && !productQuery.data) {
    return <div className="rounded-lg bg-white p-8 text-center"><p className="mb-3">Product not found.</p><Link to="/admin/products" className="text-teal-700 underline">Back to products</Link></div>;
  }
  return <ProductForm key={id ?? 'new'} id={id} product={productQuery.data} categories={categoriesQuery.data ?? []} />;
}
