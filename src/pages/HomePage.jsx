import { memo, useEffect, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import CategoryShowcase from '../components/CategoryShowcase';
import MyHeader from '../components/Header';
import ProductCard from '../components/ProductCard';
import QueryError from '../components/QueryError';
import SearchFilterBar from '../components/SearchFilterBar';
import Spinner from '../components/Spinner'; 
import { useCategories } from '../hooks/useCategories';
import { useFeaturedProducts, useProducts } from '../hooks/useProducts';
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

export default function HomePage() {
  const search = useSelector((state) => state.filters.search);
  const categoryId = useSelector((state) => state.filters.categoryId);
  const sort = useSelector((state) => state.filters.sort);
  const dispatch = useDispatch();
  const [searchParams, setSearchParams] = useSearchParams();
  const categoriesQuery = useCategories();
  const productsQuery = useProducts({ search, categoryId, sort });
  const featuredQuery = useFeaturedProducts(!search.trim() && !categoryId);
  const requestedPage = Math.max(1, Number.parseInt(searchParams.get('page') ?? '1', 10) || 1);
  const loadedPages = productsQuery.data?.pages.length ?? 0;
  const fetchNextPage = productsQuery.fetchNextPage;
  const hasNextPage = productsQuery.hasNextPage;
  const isFetchingNextPage = productsQuery.isFetchingNextPage;
  const isProductsPending = productsQuery.isPending;

  useEffect(() => {
    if (
      !isProductsPending &&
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
    isProductsPending,
    loadedPages,
    requestedPage,
  ]);

  useEffect(() => {
    if (
      !isProductsPending &&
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
    loadedPages,
    requestedPage,
    hasNextPage,
    isProductsPending,
    searchParams,
    setSearchParams,
  ]);

  useEffect(() => {
    const params = new URLSearchParams();
    if (search) params.set('q', search);
    if (categoryId) params.set('category', categoryId);
    if (sort !== 'newest') params.set('sort', sort);
    if (requestedPage > 1) params.set('page', String(requestedPage));
    if (params.toString() !== searchParams.toString()) {
      setSearchParams(params, { replace: true });
    }
  }, [search, categoryId, sort, requestedPage, searchParams, setSearchParams]);

  const pages = productsQuery.data?.pages;
  const products = useMemo(() => pages?.flatMap((page) => page.items) ?? [], [pages]);
  const lastPage = pages?.at(-1);
  const isFiltered = Boolean(search.trim() || categoryId);
  const featured = featuredQuery.data ?? [];
  const categories = categoriesQuery.data ?? [];
  const categoryName = categories.find((category) => category.id === categoryId)?.name;

  return (
    <div className="space-y-10">
      <MyHeader />

      <SearchFilterBar
        categories={categories}
      />

      {categoriesQuery.isPending ? (
        <Spinner label="Loading categories..." />
      ) : categoriesQuery.isError ? (
        <QueryError error={categoriesQuery.error} onRetry={categoriesQuery.refetch} />
      ) : (
        <CategoryShowcase categories={categories} categoryId={categoryId} />
      )}

      {!isFiltered && (featuredQuery.isPending || featuredQuery.isError || featured.length > 0) && (
        <section>
          <div className="mb-4">
            <p className="mb-1 text-sm font-medium text-teal-700">Handpicked for you</p>
            <h2 className="text-2xl font-semibold">Featured Products</h2>
          </div>
          {featuredQuery.isPending ? (
            <Spinner label="Loading featured products..." />
          ) : featuredQuery.isError ? (
            <QueryError error={featuredQuery.error} onRetry={featuredQuery.refetch} />
          ) : featured.length > 0 ? (
            <ProductGrid products={featured} />
          ) : null}
        </section>
      )}

      <section>
        <div className="mb-4 flex items-end justify-between">
          <div>
            <p className="mb-1 text-sm text-slate-500">
              {categoryName || (search ? `Results for “${search}”` : 'Explore our collection')}
            </p>
            <h2 className="text-2xl font-semibold">{categoryName || 'All Products'}</h2>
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
            <p className="font-medium text-slate-700">No products match your filters.</p>
            <button type="button" onClick={() => dispatch(resetFilters())} className="mt-3 text-sm font-medium text-teal-700 hover:underline">
              Clear filters
            </button>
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
            {productsQuery.isError && <p role="alert" className="mt-4 text-sm text-red-700">{productsQuery.error.message}</p>}
            {productsQuery.hasNextPage && (
              <div className="mt-6 text-center">
                <button
                  type="button"
                  disabled={productsQuery.isFetchingNextPage}
                  onClick={() => {
                    fetchNextPage().then((result) => {
                      if (result.data?.pages.length > loadedPages) {
                        const nextParams = new URLSearchParams(searchParams);
                        nextParams.set('page', String(result.data.pages.length));
                        setSearchParams(nextParams);
                      }
                    });
                  }}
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
