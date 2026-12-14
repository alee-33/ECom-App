import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { resetFilters, setCategory, setSort } from '../store/actions';
import { useProductSuggestions } from '../hooks/useProducts';

export default function SearchFilterBar({
  categories = [],
  search = '',
  categoryId: categoryIdOverride,
  sort: sortOverride,
  onCategoryChange,
  onSortChange,
  onClearFilters,
  onClearSearch,
}) {
  const storedCategoryId = useSelector((state) => state.filters.categoryId);
  const storedSort = useSelector((state) => state.filters.sort);
  const categoryId = categoryIdOverride ?? storedCategoryId;
  const sort = sortOverride ?? storedSort;
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState(search);
  const [debouncedSearch, setDebouncedSearch] = useState(search.trim());
  const [focused, setFocused] = useState(false);
  const [suggestionsOpen, setSuggestionsOpen] = useState(false);
  const [activeSuggestion, setActiveSuggestion] = useState(-1);
  const suggestionsId = 'product-search-suggestions';
  const suggestionsQuery = useProductSuggestions(debouncedSearch);
  const suggestions = suggestionsQuery.data ?? [];
  const isCurrentSearch = debouncedSearch === searchTerm.trim();

  useEffect(() => {
    const timeoutId = window.setTimeout(() => setDebouncedSearch(searchTerm.trim()), 300);
    return () => window.clearTimeout(timeoutId);
  }, [searchTerm]);

  function submitSearch(event) {
    event.preventDefault();
    const term = searchTerm.trim();
    if (!term) return;
    setSuggestionsOpen(false);
    navigate(`/products?search=${encodeURIComponent(term)}`);
  }

  function openProduct(product) {
    setSuggestionsOpen(false);
    navigate(`/products/${product.id}`);
  }

  return (
    <section aria-label="Search and filter products" className="rounded-lg border border-slate-200 bg-white p-4">
      <div className="grid gap-3 md:grid-cols-[2fr_1fr_1fr_auto]">
        <div className="relative">
          <label htmlFor="product-search" className="mb-1 block text-sm font-medium">Search products</label>
          <form onSubmit={submitSearch} className="flex gap-2">
            <input
              id="product-search"
              type="search"
              value={searchTerm}
              autoComplete="off"
              aria-autocomplete="list"
              aria-expanded={focused && suggestionsOpen && isCurrentSearch && searchTerm.trim().length >= 2}
              aria-controls={suggestionsId}
              aria-activedescendant={activeSuggestion >= 0 ? `${suggestionsId}-${activeSuggestion}` : undefined}
              onFocus={() => {
                setFocused(true);
                setSuggestionsOpen(true);
              }}
              onBlur={() => setFocused(false)}
              onKeyDown={(event) => {
                if (event.key === 'Escape') setSuggestionsOpen(false);
                if (!suggestions.length || !suggestionsOpen || !isCurrentSearch) return;
                if (event.key === 'ArrowDown') {
                  event.preventDefault();
                  setActiveSuggestion((index) => (index + 1) % suggestions.length);
                } else if (event.key === 'ArrowUp') {
                  event.preventDefault();
                  setActiveSuggestion((index) => index <= 0 ? suggestions.length - 1 : index - 1);
                } else if (event.key === 'Enter' && activeSuggestion >= 0) {
                  event.preventDefault();
                  openProduct(suggestions[activeSuggestion]);
                }
              }}
              onChange={(event) => {
                const nextSearch = event.target.value;
                setSearchTerm(nextSearch);
                setActiveSuggestion(-1);
                setSuggestionsOpen(true);
                if (!nextSearch.trim() && search.trim()) onClearSearch?.();
              }}
              className="min-w-0 flex-1 rounded border border-slate-300 px-3 py-2 text-sm focus:border-teal-700 focus:outline-none focus:ring-1 focus:ring-teal-700"
              placeholder="Search by product name"
            />
            <button type="submit" className="rounded bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800">
              Search
            </button>
          </form>
          {focused && suggestionsOpen && isCurrentSearch && searchTerm.trim().length >= 2 && (
            <ul
              id={suggestionsId}
              role="listbox"
              aria-label="Product suggestions"
              className="absolute z-20 mt-1 max-h-56 w-full overflow-auto rounded border border-slate-200 bg-white shadow-lg"
            >
              {suggestionsQuery.isPending ? (
                <li className="px-3 py-2 text-sm text-slate-500">Loading suggestions...</li>
              ) : suggestionsQuery.isError ? (
                <li role="alert" className="px-3 py-2 text-sm text-red-700">Could not load product suggestions.</li>
              ) : suggestions.map((product, index) => (
                <li key={product.id}>
                  <Link
                    id={`${suggestionsId}-${index}`}
                    role="option"
                    aria-selected={activeSuggestion === index}
                    to={`/products/${product.id}`}
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => setSuggestionsOpen(false)}
                    className={`block px-3 py-2 text-sm hover:bg-teal-50 ${activeSuggestion === index ? 'bg-teal-50' : ''}`}
                  >
                    {product.name}
                  </Link>
                </li>
              ))}
              {!suggestionsQuery.isPending && !suggestionsQuery.isError && suggestions.length === 0 && (
                <li className="px-3 py-2 text-sm text-slate-500">No matching products.</li>
              )}
            </ul>
          )}
        </div>
        <div>
          <label htmlFor="product-category" className="mb-1 block text-sm font-medium">Category</label>
          <select
            id="product-category"
            value={categoryId}
            onChange={(event) => {
              if (onCategoryChange) onCategoryChange(event.target.value);
              else dispatch(setCategory(event.target.value));
            }}
            className="w-full rounded border border-slate-300 bg-white px-3 py-2 text-sm"
          >
            <option value="">All categories</option>
            {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="product-sort" className="mb-1 block text-sm font-medium">Sort by</label>
          <select
            id="product-sort"
            value={sort}
            onChange={(event) => {
              if (onSortChange) onSortChange(event.target.value);
              else dispatch(setSort(event.target.value));
            }}
            className="w-full rounded border border-slate-300 bg-white px-3 py-2 text-sm"
          >
            <option value="newest">Newest</option>
            <option value="price_asc">Price: low to high</option>
            <option value="price_desc">Price: high to low</option>
          </select>
        </div>
        {(categoryId || sort !== 'newest') && (
          <div className="flex items-end">
            <button
              type="button"
              onClick={() => onClearFilters ? onClearFilters() : dispatch(resetFilters())}
              className="rounded border border-slate-300 px-3 py-2 text-sm hover:bg-slate-50"
            >
              Clear filters
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
