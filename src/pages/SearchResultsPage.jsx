import { memo, useEffect, useMemo } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import ProductCard from '../components/ProductCard';
import QueryError from '../components/QueryError';
import SearchFilterBar from '../components/SearchFilterBar';
import Spinner from '../components/Spinner';
import { useCategories } from '../hooks/useCategories';
import { useProducts } from '../hooks/useProducts';
import { resetFilters } from '../store/actions';

const ProductGrid = memo(function ProductGrid({ products }) {
  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
      {products.map((product) => (
        <Link
          key={product.id}
          to={`/products/${product.id}`}
          className="block rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-700"
        >
          <ProductCard product={product} />
        </Link>
      ))}
    </div>
  );
}); 

export default function SearchResultsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const search = searchParams.get('search')?.trim() ?? '';
  const categoryId = searchParams.get('category') ?? '';
  const requestedSort = searchParams.get('sort');
  const sort = ['price_asc', 'price_desc'].includes(requestedSort) ? requestedSort : 'newest';
  const requestedPage = Math.max(1, Number.parseInt(searchParams.get('page') ?? '1', 10) || 1);
  const categoriesQuery = useCategories();
  const productsQuery = useProducts({ search, categoryId, sort });
  const {
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isPending,
  } = productsQuery;
  const pages = productsQuery.data?.pages;
  const products = useMemo(() => pages?.flatMap((page) => page.items) ?? [], [pages]);
  const lastPage = pages?.at(-1);
  const loadedPages = pages?.length ?? 0;

  useEffect(() => {
    if (
      !isPending &&
      hasNextPage &&
      !isFetchingNextPage &&
      loadedPages < requestedPage
    ) {
      void fetchNextPage();
    }
  }, [
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isPending,
    loadedPages,
    requestedPage,
  ]); 

  useEffect(() => {
    if (
      !isPending &&
      !hasNextPage &&
      loadedPages > 0 &&
      loadedPages < requestedPage
    ) {
      const params = new URLSearchParams(searchParams);
      if (loadedPages > 1) params.set('page', String(loadedPages));
      else params.delete('page');
      setSearchParams(params, { replace: true });
    }
  }, [
    hasNextPage,
    isPending,
    loadedPages,
    requestedPage,
    searchParams,
    setSearchParams,
  ]);

  function updateFilter(key, value) {
    const params = new URLSearchParams(searchParams);
    if (value) params.set(key, value);
    else params.delete(key);
    params.delete('page');
    setSearchParams(params);
  }

  function clearFilters() {
    const params = new URLSearchParams(searchParams);
    params.delete('category');
    params.delete('sort');
    params.delete('page');
    setSearchParams(params);
  }

  function clearSearch() {
    dispatch(resetFilters());
    navigate('/');
  }

  async function loadNextPage() {
    const result = await fetchNextPage();
    if (result.data?.pages.length > loadedPages) {
      const params = new URLSearchParams(searchParams);
      params.set('page', String(result.data.pages.length));
      setSearchParams(params);
    }
  }

  const categories = categoriesQuery.data ?? [];
  const categoryName = categories.find((category) => category.id === categoryId)?.name;

  return (
    <div className="space-y-8">
      <header>
        <p className="mb-1 text-sm font-medium text-teal-700">Product search</p>
        <h1 className="text-3xl font-semibold">Search products</h1>
      </header>

      <SearchFilterBar
        key={search}
        categories={categories}
        search={search}
        categoryId={categoryId}
        sort={sort}
        onCategoryChange={(value) => updateFilter('category', value)}
        onSortChange={(value) => updateFilter('sort', value === 'newest' ? '' : value)}
        onClearFilters={clearFilters}
        onClearSearch={clearSearch}
      />

      {categoriesQuery.isError && <QueryError error={categoriesQuery.error} onRetry={categoriesQuery.refetch} />}

      <section>
        <div className="mb-4 flex items-end justify-between gap-4">
          <div>
            <p className="mb-1 text-sm text-slate-500">
              {search ? `Results for “${search}”` : 'Browse all products'}
            </p>
            <h2 className="text-2xl font-semibold">{categoryName || 'Products'}</h2>
          </div>
          {lastPage && (
            <span className="text-sm text-slate-500">
              Showing {products.length} of {lastPage.count} products
            </span>
          )}
        </div>

        {productsQuery.isPending ? (
          <Spinner label="Loading products..." />
        ) : productsQuery.isError && !productsQuery.data ? (
          <QueryError error={productsQuery.error} onRetry={productsQuery.refetch} />
        ) : products.length === 0 ? (
          <div className="rounded-lg border border-dashed border-slate-300 bg-white py-16 text-center">
            <p className="font-medium text-slate-700">No products match your search.</p>
            <Link to="/" className="mt-3 inline-block text-sm font-medium text-teal-700 hover:underline">
              Back to the store
            </Link>
          </div>
        ) : (
          <>
            <div
              className={
                productsQuery.isFetching && !productsQuery.isFetchingNextPage
                  ? 'opacity-60 transition-opacity'
                  : 'transition-opacity'
              }
            >
              <ProductGrid products={products} />
            </div>
            {productsQuery.isError && (
              <p role="alert" className="mt-4 text-sm text-red-700">{productsQuery.error.message}</p>
            )}
            {productsQuery.hasNextPage && (
              <div className="mt-6 text-center">
                <button
                  type="button"
                  disabled={productsQuery.isFetchingNextPage}
                  onClick={loadNextPage}
                  className="rounded-lg bg-teal-700 px-5 py-2.5 text-sm font-medium text-white hover:bg-teal-800 disabled:opacity-60"
                >
                  {productsQuery.isFetchingNextPage ? 'Loading...' : 'Load more'}
                </button>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}
