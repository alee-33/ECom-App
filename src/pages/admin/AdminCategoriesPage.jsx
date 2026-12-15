import { useEffect, useRef, useState } from 'react';
import QueryError from '../../components/QueryError';
import Spinner from '../../components/Spinner';
import { useAddCategory, useUpdateCategory } from '../../hooks/useAdminCategories';
import { useCategories } from '../../hooks/useCategories';

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

export default function AdminCategoriesPage() {
  const categoriesQuery = useCategories();
  const addMutation = useAddCategory();
  const updateMutation = useUpdateCategory();
  const [name, setName] = useState('');
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [validationError, setValidationError] = useState('');
  const [editingId, setEditingId] = useState('');
  const [editingName, setEditingName] = useState('');
  const [editingImageFile, setEditingImageFile] = useState(null);
  const [editingImagePreviewUrl, setEditingImagePreviewUrl] = useState('');
  const [editError, setEditError] = useState('');
  const [editImageError, setEditImageError] = useState('');
  const formRef = useRef(null);
  const imageInputRef = useRef(null);
  const previewUrlRef = useRef(null);
  const editImageInputRef = useRef(null);
  const editingImagePreviewUrlRef = useRef(null);

  useEffect(() => {
    return () => {
      if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
      if (editingImagePreviewUrlRef.current) URL.revokeObjectURL(editingImagePreviewUrlRef.current);
    };
  }, []);

  function handleFileChange(event) {
    const selected = event.target.files?.[0] ?? null;
    setValidationError('');
    if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
    previewUrlRef.current = null;
    setPreviewUrl('');
    if (selected && !selected.type.startsWith('image/')) {
      setValidationError('Choose a valid image file.');
      event.target.value = '';
      setFile(null);
      return;
    }
    if (selected && selected.size > MAX_IMAGE_SIZE) {
      setValidationError('The image must be 5 MB or smaller.');
      event.target.value = '';
      setFile(null);
      return;
    }
    setFile(selected);
    if (selected) {
      const url = URL.createObjectURL(selected);
      previewUrlRef.current = url;
      setPreviewUrl(url);
    }
  }

  function clearEditingImage() {
    if (editingImagePreviewUrlRef.current) URL.revokeObjectURL(editingImagePreviewUrlRef.current);
    editingImagePreviewUrlRef.current = null;
    setEditingImageFile(null);
    setEditingImagePreviewUrl('');
    setEditImageError('');
    if (editImageInputRef.current) editImageInputRef.current.value = '';
  }

  function handleEditImageChange(event) {
    const selected = event.target.files?.[0] ?? null;
    if (!selected) return;

    clearEditingImage();
    if (!selected.type.startsWith('image/')) {
      setEditImageError('Choose a valid image file.');
      event.target.value = '';
      return;
    }
    if (selected.size === 0) {
      setEditImageError('Choose a non-empty image file.');
      event.target.value = '';
      return;
    }
    if (selected.size > MAX_IMAGE_SIZE) {
      setEditImageError('The image must be 5 MB or smaller.');
      event.target.value = '';
      return;
    }

    const url = URL.createObjectURL(selected);
    editingImagePreviewUrlRef.current = url;
    setEditingImageFile(selected);
    setEditingImagePreviewUrl(url);
  }

  function handleSubmit(event) {
    event.preventDefault();
    setValidationError('');
    if (!file) {
      setValidationError('Choose an image for the category.');
      return;
    }
    addMutation.mutate(
      { name: name.trim(), file },
      {
        onSuccess: () => {
          setName('');
          setFile(null);
          if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
          previewUrlRef.current = null;
          setPreviewUrl('');
          formRef.current?.reset();
        },
      }
    );
  }

  function startEditing(category) {
    clearEditingImage();
    setEditingId(category.id);
    setEditingName(category.name);
    setEditError('');
  }

  function cancelEditing() {
    clearEditingImage();
    setEditingId('');
    setEditingName('');
    setEditError('');
  }

  function saveCategory(event, id) {
    event.preventDefault();
    if (editImageError) return;
    setEditError('');
    updateMutation.mutate(
      { id, name: editingName, imageFile: editingImageFile },
      {
        onSuccess: () => {
          clearEditingImage();
          setEditingId('');
          setEditingName('');
        },
        onError: (error) => setEditError(error.message),
      }
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <h1 className="text-2xl font-semibold">Categories</h1>
      <form ref={formRef} onSubmit={handleSubmit} className="space-y-4 rounded-lg border border-slate-200 bg-white p-6">
        <div>
          <label htmlFor="category-name" className="mb-1 block text-sm font-medium">New category name</label>
          <input id="category-name" type="text" required value={name} onChange={(event) => setName(event.target.value)} placeholder="For example, Home & Kitchen" className="w-full rounded border border-slate-300 px-3 py-2 text-sm focus:border-teal-700 focus:outline-none focus:ring-1 focus:ring-teal-700" />
        </div>
        <div>
          <p className="mb-1 block text-sm font-medium">Category image</p>
          <div className="flex flex-col items-start justify-between gap-3 rounded-lg border border-dashed border-slate-300 bg-slate-50 p-4 sm:flex-row sm:items-center">
            <div>
              <p className="text-sm font-medium text-slate-800">{file?.name ?? 'Choose a category image'}</p>
              <p className="mt-1 text-xs text-slate-500">Image file, up to 5 MB.</p>
            </div>
            <button
              type="button"
              onClick={() => imageInputRef.current?.click()}
              className="shrink-0 rounded border border-slate-300 bg-white px-4 py-2 text-sm font-medium hover:bg-slate-100"
            >
              Browse image
            </button>
            <input
              ref={imageInputRef}
              id="category-image"
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="sr-only"
              aria-label="Choose category image"
            />
          </div>
          <div className="mt-4 flex min-h-32 items-center gap-4 rounded-lg border border-slate-200 bg-white p-3">
            <div className="flex h-28 w-28 shrink-0 items-center justify-center overflow-hidden rounded border border-slate-200 bg-slate-50">
              {previewUrl ? (
                <img src={previewUrl} alt={`Preview of ${name || 'new category'}`} className="h-full w-full object-contain p-1" />
              ) : (
                <span className="px-2 text-center text-xs text-slate-400">Image preview</span>
              )}
            </div>
            <p className="text-sm text-slate-500">
              {file ? 'Preview of the selected category image.' : 'Your selected image will appear here.'}
            </p>
          </div>
        </div>
        {validationError && <p role="alert" className="text-sm text-red-700">{validationError}</p>}
        {addMutation.isError && <p role="alert" className="text-sm text-red-700">{addMutation.error.message}</p>}
        <button type="submit" disabled={addMutation.isPending} className="rounded bg-teal-700 px-5 py-2 text-sm font-medium text-white hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-60">
          {addMutation.isPending ? 'Adding...' : 'Add category'}
        </button>
      </form>

      <section>
        <h2 className="mb-3 text-lg font-semibold">All categories</h2>
        {categoriesQuery.isPending ? <Spinner label="Loading categories..." /> : categoriesQuery.isError ? (
          <QueryError error={categoriesQuery.error} onRetry={categoriesQuery.refetch} />
        ) : categoriesQuery.data.length === 0 ? (
          <p className="rounded-lg border border-dashed border-slate-300 bg-white py-10 text-center text-sm text-slate-600">No categories yet. Add your first one above.</p>
        ) : (
          <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            {categoriesQuery.data.map((category) => (
              <li key={category.id} className="overflow-hidden rounded-lg border border-slate-200 bg-white">
                {category.image_url ? <img src={category.image_url} alt="" loading="lazy" decoding="async" className="aspect-[4/3] w-full object-cover" /> : <div className="aspect-[4/3] bg-slate-100" />}
                <div className="p-3">
                  {editingId === category.id ? (
                    <form onSubmit={(event) => saveCategory(event, category.id)} className="space-y-3">
                      <label htmlFor={`edit-category-${category.id}`} className="block text-xs font-medium">Category name</label>
                      <input
                        id={`edit-category-${category.id}`}
                        value={editingName}
                        onChange={(event) => setEditingName(event.target.value)}
                        required
                        className="w-full rounded border border-slate-300 px-2 py-1.5 text-sm"
                      />
                      <div className="flex items-center gap-3">
                        <div className="h-16 w-16 shrink-0 overflow-hidden rounded border border-slate-200 bg-slate-50">
                          {editingImagePreviewUrl || category.image_url ? (
                            <img
                              src={editingImagePreviewUrl || category.image_url}
                              alt={`Preview of ${category.name}`}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="flex h-full items-center justify-center px-1 text-center text-[10px] text-slate-400">No image</div>
                          )}
                        </div>
                        <div className="min-w-0">
                          <input
                            ref={editImageInputRef}
                            id={`edit-category-image-${category.id}`}
                            type="file"
                            accept="image/*"
                            onChange={handleEditImageChange}
                            className="sr-only"
                            aria-label={`Choose a replacement image for ${category.name}`}
                          />
                          <button
                            type="button"
                            onClick={() => editImageInputRef.current?.click()}
                            className="rounded border border-slate-300 px-3 py-1.5 text-xs font-medium hover:bg-slate-50"
                          >
                            Change image
                          </button>
                          <p className="mt-1 truncate text-xs text-slate-500">
                            {editingImageFile?.name ?? 'Keep current image'}
                          </p>
                        </div>
                      </div>
                      {editError && <p role="alert" className="text-xs text-red-700">{editError}</p>}
                      {editImageError && <p role="alert" className="text-xs text-red-700">{editImageError}</p>}
                      <div className="flex gap-2">
                        <button type="submit" disabled={updateMutation.isPending || Boolean(editImageError)} className="rounded bg-teal-700 px-3 py-1.5 text-xs font-medium text-white disabled:opacity-60">
                          {updateMutation.isPending ? 'Saving...' : 'Save changes'}
                        </button>
                        <button type="button" onClick={cancelEditing} className="rounded border border-slate-300 px-3 py-1.5 text-xs">Cancel</button>
                      </div>
                    </form>
                  ) : (
                    <>
                      <p className="font-medium">{category.name}</p>
                      <p className="text-xs text-slate-500">{category.slug}</p>
                      <button type="button" onClick={() => startEditing(category)} className="mt-2 text-xs font-medium text-teal-700 hover:underline">
                        Edit category
                      </button>
                    </>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
