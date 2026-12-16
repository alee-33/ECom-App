import { memo, startTransition, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import ConfirmDialog from '../../components/ConfirmDialog';
import Pagination from '../../components/Pagination';
import ProductCard from '../../components/ProductCard';
import ProductSelectionBar from '../../components/ProductSelectionBar';
import QueryError from '../../components/QueryError';
import SearchFilterBar from '../../components/SearchFilterBar';
import Spinner from '../../components/Spinner';
import { PAGE_SIZE, useAdminProductsPage, useBulkProductAction, useDeleteProduct } from '../../hooks/useAdminProducts';
import { useCategories } from '../../hooks/useCategories';
import { useProductSuggestions } from '../../hooks/useProducts';
import { useScrollToPage } from '../../hooks/useScrollToPage';

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const EMPTY_PRODUCTS = [];
const VALID_SORTS = ['newest', 'oldest', 'price_asc', 'price_desc', 'name_asc', 'stock_asc'];
const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest' },
  { value: 'oldest', label: 'Oldest' },
  { value: 'price_asc', label: 'Price: low to high' },
  { value: 'price_desc', label: 'Price: high to low' },
  { value: 'name_asc', label: 'Name: A to Z' },
  { value: 'stock_asc', label: 'Stock: low to high' },
];
const FILTER_DEFAULTS = { q: '', category: '', sort: 'newest', stock: 'all', featured: 'all' };

function parsePage(value) {
  if (!/^\d+$/.test(value ?? '')) return 1;
  const page = Number(value);
  return Number.isSafeInteger(page) && page >= 1 ? page : 1;
}

function readFilters(params) {
  const category = params.get('category') ?? '';
  const requestedSort = params.get('sort');
  const stock = params.get('stock');
  const featured = params.get('featured');
  const product = params.get('product') ?? '';
  return {
    search: params.get('q')?.trim() ?? '',
    categoryId: UUID_PATTERN.test(category) ? category : '',
    sort: VALID_SORTS.includes(requestedSort) ? requestedSort : 'newest',
    stock: ['all', 'out', 'low'].includes(stock) ? stock : 'all',
    featured: ['all', 'only'].includes(featured) ? featured : 'all',
    productId: UUID_PATTERN.test(product) ? product : '',
    page: parsePage(params.get('page')),
  };
}

function productCardFieldsMatch(left, right) {
  const leftImages = left.images ?? [];
  const rightImages = right.images ?? [];
  return left.id === right.id
    && left.name === right.name
    && left.price === right.price
    && left.is_featured === right.is_featured
    && leftImages.length === rightImages.length
    && leftImages.every((image, index) => image === rightImages[index]);
}

function areProductRowsEqual(previous, next) {
  return previous.selected === next.selected
    && previous.actionsDisabled === next.actionsDisabled
    && previous.onToggle === next.onToggle
    && previous.onDeleted === next.onDeleted
    && productCardFieldsMatch(previous.product, next.product);
}

const ProductRow = memo(function ProductRow({ product, selected, actionsDisabled, onToggle, onDeleted }) {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const deleteMutation = useDeleteProduct();
  const toggleSelection = useCallback(() => onToggle(product.id), [onToggle, product.id]);
  const confirmDelete = useCallback(() => {
    if (actionsDisabled) return;
    setConfirmOpen(false);
    deleteMutation.mutate(product.id, {
      onSuccess: () => onDeleted(product.id),
    });
  }, [actionsDisabled, deleteMutation, onDeleted, product.id]);

  return (
    <>
      <ProductCard
        product={product}
        footer={
          <div className="space-y-3">
            <label className="flex items-center gap-2 text-xs font-medium text-slate-600">
              <input
                type="checkbox"
                checked={selected}
                disabled={actionsDisabled}
                onChange={toggleSelection}
                className="h-4 w-4 accent-teal-700"
              />
              Select for bulk action
            </label>
            <div className="flex gap-2">
              <Link
                to={`/admin/products/${product.id}/edit`}
                className="flex-1 rounded border border-slate-300 px-3 py-1.5 text-center text-sm font-medium hover:bg-slate-50"
              >
                Edit
              </Link>
              <button
                type="button"
                onClick={() => setConfirmOpen(true)}
                disabled={actionsDisabled || deleteMutation.isPending}
                className="flex-1 rounded border border-red-200 px-3 py-1.5 text-sm font-medium text-red-700 hover:bg-red-50 disabled:opacity-60"
              >
                {deleteMutation.isPending ? 'Deleting...' : 'Delete'}
              </button>
            </div>
            {deleteMutation.isError && (
              <p role="alert" className="text-xs text-red-700">{deleteMutation.error.message}</p>
            )}
          </div>
        }
      />
      <ConfirmDialog
        open={confirmOpen && !actionsDisabled}
        title="Delete this product?"
        message={`"${product.name}" will be removed from the store. This can't be undone.`}
        onConfirm={confirmDelete}
        onCancel={() => setConfirmOpen(false)}
      />
    </>
  );
}, areProductRowsEqual);

export default function AdminProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  const listingRef = useRef(null);
  const [selectionState, setSelectionState] = useState({ scope: null, ids: [] });
  const [confirmBulkDelete, setConfirmBulkDelete] = useState(false);
  const [confirmBulkDeleteScope, setConfirmBulkDeleteScope] = useState(null);
  const [suggestionSearch, setSuggestionSearch] = useState('');
  const filters = readFilters(searchParams);
  const categoriesQuery = useCategories();
  const query = useAdminProductsPage(filters);
  const suggestionsQuery = useProductSuggestions(suggestionSearch);
  const {
    mutate: mutateBulk,
    isPending: isBulkPending,
    isError: isBulkError,
    error: bulkError,
  } = useBulkProductAction();
  const selectionDisabled = query.isPlaceholderData || isBulkPending;
  const products = query.data?.items ?? EMPTY_PRODUCTS;
  const count = query.data?.count ?? 0;
  const totalPages = Math.max(1, Math.ceil(count / PAGE_SIZE));
  const displayedPage = Math.min(query.data?.page ?? filters.page, totalPages);
  const rangeStart = count === 0 ? 0 : (displayedPage - 1) * PAGE_SIZE + 1;
  const rangeEnd = Math.min(displayedPage * PAGE_SIZE, count);
  const currentIds = useMemo(() => products.map((product) => product.id), [products]);
  const currentIdSet = useMemo(() => new Set(currentIds), [currentIds]);
  const filterKey = JSON.stringify([
    filters.search,
    filters.categoryId,
    filters.sort,
    filters.stock,
    filters.featured,
    filters.productId,
  ]);
  const selectionScope = useMemo(
    () => ({ filterKey, page: filters.page }),
    [filterKey, filters.page],
  );
  const selectedIds = useMemo(
    () => selectionState.scope === selectionScope ? selectionState.ids : [],
    [selectionScope, selectionState],
  );
  const effectiveSelectedIds = useMemo(
    () => selectedIds.filter((id) => currentIdSet.has(id)),
    [currentIdSet, selectedIds],
  );
  const selectedSet = useMemo(() => new Set(effectiveSelectedIds), [effectiveSelectedIds]);
  const allSelected = currentIds.length > 0 && effectiveSelectedIds.length === currentIds.length;
  const categories = categoriesQuery.data ?? [];
  const updateParams = useCallback((params, { replace = false } = {}) => {
    const query = params.toString();
    const nextUrl = `${location.pathname}${query ? `?${query}` : ''}`;
    const currentUrl = `${location.pathname}${location.search}`;
    if (nextUrl !== currentUrl) setSearchParams(params, { replace });
  }, [location.pathname, location.search, setSearchParams]);
  const canonicalPage =
    query.data && !query.isPlaceholderData
      ? Math.min(filters.page, totalPages)
      : filters.page;

  useScrollToPage(filters.page, listingRef);

  useEffect(() => {
    const params = new URLSearchParams();
    if (filters.search) params.set('q', filters.search);
    if (filters.categoryId) params.set('category', filters.categoryId);
    if (filters.sort !== 'newest') params.set('sort', filters.sort);
    if (filters.stock !== 'all') params.set('stock', filters.stock);
    if (filters.featured !== 'all') params.set('featured', filters.featured);
    if (filters.productId) params.set('product', filters.productId);
    if (canonicalPage > 1) params.set('page', String(canonicalPage));
    updateParams(params, { replace: true });
  }, [filters.search, filters.categoryId, filters.sort, filters.stock, filters.featured, filters.productId, canonicalPage, updateParams]);

  useEffect(() => {
    if (selectionState.scope !== selectionScope) return;
    const visibleSelection = selectionState.ids.filter((id) => currentIdSet.has(id));
    if (visibleSelection.length === selectionState.ids.length) return;
    startTransition(() => {
      setSelectionState({ scope: selectionScope, ids: visibleSelection });
    });
  }, [currentIdSet, selectionScope, selectionState]);

  const updateFilters = useCallback((updates) => {
    const params = new URLSearchParams(searchParams);
    for (const [key, value] of Object.entries(updates)) {
      if (value === FILTER_DEFAULTS[key]) params.delete(key);
      else params.set(key, value);
    }
    params.delete('product');
    params.delete('page');
    setSelectionState({ scope: selectionScope, ids: [] });
    updateParams(params);
  }, [searchParams, selectionScope, updateParams]);

  const handleSearchDraftChange = useCallback((value) => {
    setSelectionState({ scope: selectionScope, ids: [] });
    const params = new URLSearchParams(searchParams);
    if (value) params.set('q', value);
    else params.delete('q');
    params.delete('product');
    params.delete('page');
    updateParams(params, { replace: true });
  }, [searchParams, selectionScope, updateParams]);

  const selectSuggestion = useCallback((product) => {
    const params = new URLSearchParams(searchParams);
    params.set('product', product.id);
    params.delete('page');
    setSelectionState({ scope: selectionScope, ids: [] });
    updateParams(params);
  }, [searchParams, selectionScope, updateParams]);

  const showAllProducts = useCallback(() => {
    const params = new URLSearchParams(searchParams);
    params.delete('product');
    params.delete('page');
    setSelectionState({ scope: selectionScope, ids: [] });
    updateParams(params);
  }, [searchParams, selectionScope, updateParams]);

  const clearFilters = useCallback(() => {
    setSelectionState({ scope: selectionScope, ids: [] });
    updateParams(new URLSearchParams());
  }, [selectionScope, updateParams]);

  const changePage = useCallback((nextPage) => {
    const params = new URLSearchParams(searchParams);
    if (nextPage > 1) params.set('page', String(nextPage));
    else params.delete('page');
    setSelectionState({ scope: selectionScope, ids: [] });
    updateParams(params);
  }, [searchParams, selectionScope, updateParams]);

  const toggleProduct = useCallback((id) => {
    if (selectionDisabled) return;
    setSelectionState((current) => {
      const currentSelection = current.scope === selectionScope ? current.ids : [];
      const ids = currentSelection.includes(id)
        ? currentSelection.filter((value) => value !== id)
        : [...currentSelection, id];
      return { scope: selectionScope, ids };
    });
  }, [selectionDisabled, selectionScope]);

  const removeDeletedProduct = useCallback((id) => {
    setSelectionState((current) => current.scope === selectionScope
      ? { scope: selectionScope, ids: current.ids.filter((value) => value !== id) }
      : current);
  }, [selectionScope]);

  const selectAllOnPage = useCallback((checked) => {
    if (selectionDisabled) return;
    setSelectionState({ scope: selectionScope, ids: checked ? currentIds : [] });
  }, [currentIds, selectionDisabled, selectionScope]);

  const runBulkAction = useCallback((action) => {
    if (selectionDisabled || effectiveSelectedIds.length === 0) return;
    mutateBulk(
      { ids: effectiveSelectedIds, action },
      { onSuccess: () => setSelectionState({ scope: selectionScope, ids: [] }) },
    );
  }, [effectiveSelectedIds, mutateBulk, selectionDisabled, selectionScope]);

  const featureSelected = useCallback(() => runBulkAction('feature'), [runBulkAction]);
  const unfeatureSelected = useCallback(() => runBulkAction('unfeature'), [runBulkAction]);
  const deleteSelected = useCallback(() => {
    setConfirmBulkDeleteScope(selectionScope);
    setConfirmBulkDelete(true);
  }, [selectionScope]);

  const categoriesError = categoriesQuery.isError;

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Products</h1>
        <Link to="/admin/products/new" className="rounded bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800">
          Add product
        </Link>
      </div>

      <SearchFilterBar
        categories={categories}
        search={filters.search}
        searchValue={filters.search}
        categoryId={filters.categoryId}
        sort={filters.sort}
        sortOptions={SORT_OPTIONS}
        suggestionMode="button"
        suggestions={suggestionsQuery.data ?? []}
        suggestionsPending={suggestionsQuery.isFetching}
        suggestionsError={suggestionsQuery.isError}
        onSuggestionQueryChange={setSuggestionSearch}
        onSearchDraftChange={handleSearchDraftChange}
        onSearchSubmit={(value) => updateFilters({ q: value })}
        onCategoryChange={(value) => updateFilters({ category: value })}
        onSortChange={(value) => updateFilters({ sort: value })}
        onSuggestionSelect={selectSuggestion}
        onClearFilters={clearFilters}
        hasActiveFilters={Boolean(
          filters.search
          || filters.categoryId
          || filters.sort !== 'newest'
          || filters.stock !== 'all'
          || filters.featured !== 'all'
          || filters.productId
        )}
        extraFilters={(
          <>
            <div>
              <label htmlFor="product-stock-filter" className="mb-1 block text-sm font-medium">Stock</label>
              <select
                id="product-stock-filter"
                value={filters.stock}
                onChange={(event) => updateFilters({ stock: event.target.value })}
                className="w-full rounded border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                <option value="all">All</option>
                <option value="out">Out of stock</option>
                <option value="low">Low stock</option>
              </select>
            </div>
            <label className="flex items-center gap-2 self-end pb-2 text-sm">
              <input
                type="checkbox"
                checked={filters.featured === 'only'}
                onChange={(event) => updateFilters({ featured: event.target.checked ? 'only' : 'all' })}
                className="h-4 w-4 accent-teal-700"
              />
              Featured only
            </label>
          </>
        )}
      />

      {categoriesError && (
        <QueryError error={categoriesQuery.error} onRetry={categoriesQuery.refetch} />
      )}
      {query.isPending && !query.data ? (
        <Spinner label="Loading products..." />
      ) : query.isError && !query.data ? (
        <QueryError error={query.error} onRetry={query.refetch} />
      ) : (
        <>
          {filters.productId && (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-slate-600">
                {products[0] ? `Showing 1 product: ${products[0].name}` : 'No product matches this selection.'}
              </p>
              <button
                type="button"
                onClick={showAllProducts}
                className="text-sm font-medium text-teal-700 hover:underline"
              >
                Show all products
              </button>
            </div>
          )}

          <section ref={listingRef}>
            <div className="mb-4 flex flex-wrap items-end justify-between gap-4">
              <h2 className="text-lg font-semibold">Products ({count})</h2>
              {query.data && (
                <span className="text-sm text-slate-500">
                  Showing {rangeStart}-{rangeEnd} of {count} products
                </span>
              )}
            </div>

            {products.length > 0 && (
              <ProductSelectionBar
                selectedCount={effectiveSelectedIds.length}
                allSelected={allSelected}
                disabled={selectionDisabled}
                pending={isBulkPending}
                error={isBulkError ? bulkError.message : ''}
                onSelectAll={selectAllOnPage}
                onFeature={featureSelected}
                onUnfeature={unfeatureSelected}
                onDelete={deleteSelected}
              />
            )}
            {query.isFetching && <p className="mb-3 text-sm text-slate-500">Refreshing products...</p>}
            {products.length === 0 ? (
              <div className="rounded-lg border border-dashed border-slate-300 bg-white py-16 text-center">
                <p className="text-slate-600">No products match these filters.</p>
                <Link to="/admin/products/new" className="mt-3 inline-block text-sm font-medium text-teal-700 hover:underline">
                  Add product
                </Link>
              </div>
            ) : (
              <div className={query.isFetching ? 'opacity-60' : ''}>
                <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
                  {products.map((product) => (
                    <ProductRow
                      key={product.id}
                      product={product}
                      selected={selectedSet.has(product.id)}
                      actionsDisabled={selectionDisabled}
                      onToggle={toggleProduct}
                      onDeleted={removeDeletedProduct}
                    />
                  ))}
                </div>
              </div>
            )}
            {query.isError && (
              <p role="alert" className="mt-4 text-sm text-red-700">{query.error.message}</p>
            )}
            <div className="mt-6">
              <Pagination
                page={Math.min(filters.page, totalPages)}
                totalPages={totalPages}
                onPageChange={changePage}
              />
            </div>
          </section>
          <ConfirmDialog
            open={confirmBulkDelete && confirmBulkDeleteScope === selectionScope && !query.isPlaceholderData}
            title={`Delete ${effectiveSelectedIds.length} products on this page?`}
            message="The selected products will be removed from the store. This can't be undone."
            onConfirm={() => {
              setConfirmBulkDelete(false);
              setConfirmBulkDeleteScope(null);
              runBulkAction('delete');
            }}
            onCancel={() => {
              setConfirmBulkDelete(false);
              setConfirmBulkDeleteScope(null);
            }}
          />
        </>
      )}
    </div>
  );
}
