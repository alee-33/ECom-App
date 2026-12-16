import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Pagination from '../components/Pagination';
import ProductGrid from '../components/ProductGrid';
import QueryError from '../components/QueryError';
import SearchFilterBar from '../components/SearchFilterBar';
import Spinner from '../components/Spinner';
import { useCategories } from '../hooks/useCategories';
import { useScrollToPage } from '../hooks/useScrollToPage';
import { useStorefrontFilterActions } from '../hooks/useStorefrontFilterActions';
import { PAGE_SIZE, useProductSuggestions, useProducts } from '../hooks/useProducts';
import { useStorefrontFiltersUrl } from '../hooks/useStorefrontFiltersUrl';
import { filtersMatch, parseFilters } from '../utils/filterParams';

export default function SearchResultsPage() {
  const filters = useSelector((state) => state.filters);
  const { search, categoryId, sort, page } = filters;
  const location = useLocation();
  const {
    changeSearch,
    changeCategory,
    changeSort,
    changePage,
    clearFilters,
    correctPage,
  } = useStorefrontFilterActions();
  const listingRef = useRef(null);
  const [suggestionSearch, setSuggestionSearch] = useState(search);
  const categoriesQuery = useCategories();
  const productsQuery = useProducts({ search, categoryId, sort }, page);
  const suggestionsQuery = useProductSuggestions(suggestionSearch);
  const categories = categoriesQuery.data ?? [];
  const products = productsQuery.data?.items ?? [];
  const count = productsQuery.data?.count ?? 0;
  const totalPages = Math.max(1, Math.ceil(count / PAGE_SIZE));
  const pageForRange = Math.min(productsQuery.data?.page ?? page, totalPages);
  const rangeStart = count === 0 ? 0 : (pageForRange - 1) * PAGE_SIZE + 1;
  const rangeEnd = Math.min(pageForRange * PAGE_SIZE, count);
  const categoryName = categories.find((category) => category.id === categoryId)?.name;
  const returnTo = `${location.pathname}${location.search}`;

  useStorefrontFiltersUrl();
  useScrollToPage(page, listingRef);

  useEffect(() => {
    if (
      filtersMatch(filters, parseFilters(location.search))
      && productsQuery.data
      && !productsQuery.isPlaceholderData
      && page > totalPages
    ) {
      correctPage(totalPages);
    }
  }, [correctPage, filters, location.search, page, productsQuery.data, productsQuery.isPlaceholderData, totalPages]);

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
        onSearchSubmit={changeSearch}
        onSuggestionQueryChange={setSuggestionSearch}
        suggestions={suggestionsQuery.data ?? []}
        suggestionsPending={suggestionsQuery.isFetching}
        suggestionsError={suggestionsQuery.isError}
        suggestionReturnTo={returnTo}
        onCategoryChange={changeCategory}
        onSortChange={changeSort}
        onClearFilters={clearFilters}
      />

      {categoriesQuery.isError && (
        <QueryError error={categoriesQuery.error} onRetry={categoriesQuery.refetch} />
      )}

      <section ref={listingRef}>
        <div className="mb-4 flex items-end justify-between gap-4">
          <div>
            <p className="mb-1 text-sm text-slate-500">
              {search ? `Results for “${search}”` : 'Browse all products'}
            </p>
            <h2 className="text-2xl font-semibold">{categoryName || 'Products'}</h2>
          </div>
          {productsQuery.data && (
            <span className="text-sm text-slate-500">
              Showing {rangeStart}-{rangeEnd} of {count} products
            </span>
          )}
        </div>

        {productsQuery.isPending && !productsQuery.data ? (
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
            <div className={productsQuery.isFetching ? 'opacity-60' : ''}>
              <ProductGrid products={products} returnTo={returnTo} />
            </div>
            {productsQuery.isError && (
              <p role="alert" className="mt-4 text-sm text-red-700">{productsQuery.error.message}</p>
            )}
          </>
        )}
        <div className="mt-6">
          <Pagination
            page={Math.min(page, totalPages)}
            totalPages={totalPages}
            onPageChange={changePage}
          />
        </div>
      </section>
    </div>
  );
}
