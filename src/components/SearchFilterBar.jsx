import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

export default function SearchFilterBar({
  categories = [],
  search = '',
  searchValue,
  categoryId = '',
  sort = 'newest',
  sortOptions = [
    { value: 'newest', label: 'Newest' },
    { value: 'price_asc', label: 'Price: low to high' },
    { value: 'price_desc', label: 'Price: high to low' },
  ],
  onSearchSubmit,
  onSearchDraftChange,
  onSuggestionQueryChange,
  onCategoryChange,
  onSortChange,
  onClearFilters,
  hasActiveFilters,
  suggestions = [],
  suggestionsPending = false,
  suggestionsError = false,
  suggestionMode = 'link',
  suggestionReturnTo = '/',
  onSuggestionSelect,
  extraFilters,
}) {
  const [draftSearch, setDraftSearch] = useState(search);
  const searchTerm = searchValue ?? draftSearch;
  const isSearchControlled = searchValue !== undefined;
  const showSuggestions = searchTerm.trim().length >= 2;
  const canClearFilters = hasActiveFilters ?? Boolean(search.trim() || categoryId || sort !== 'newest');
  const [focused, setFocused] = useState(false);
  const [suggestionsOpen, setSuggestionsOpen] = useState(false);
  const [activeSuggestion, setActiveSuggestion] = useState(-1);
  const activeSuggestionIndex = activeSuggestion < suggestions.length ? activeSuggestion : -1;
  const suggestionsId = 'product-search-suggestions';

  useEffect(() => {
    const timeoutId = window.setTimeout(
      () => onSuggestionQueryChange?.(searchTerm.trim()),
      300,
    );
    return () => window.clearTimeout(timeoutId);
  }, [onSuggestionQueryChange, searchTerm]);

  function submitSearch(event) {
    event.preventDefault();
    setSuggestionsOpen(false);
    onSearchSubmit?.(searchTerm.trim());
  }

  function renderSuggestion(product, index) {
    if (suggestionMode === 'button') {
      return (
        <button
          id={`${suggestionsId}-${index}`}
          type="button"
          role="option"
          aria-selected={activeSuggestionIndex === index}
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => {
            setSuggestionsOpen(false);
            onSuggestionSelect?.(product);
          }}
          className="block w-full px-3 py-2 text-left text-sm hover:bg-teal-50"
        >
          {product.name}
        </button>
      );
    }

    return (
      <Link
        id={`${suggestionsId}-${index}`}
        role="option"
        aria-selected={activeSuggestionIndex === index}
        to={`/products/${product.id}`}
        state={{ from: suggestionReturnTo, depth: 1 }}
        onMouseDown={(event) => event.preventDefault()}
        onClick={() => setSuggestionsOpen(false)}
        className="block px-3 py-2 text-sm hover:bg-teal-50"
      >
        {product.name}
      </Link>
    );
  }

  return (
    <section aria-label="Search and filter products" className="rounded-lg border border-slate-200 bg-white p-4">
      <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
        <div className="relative">
          <label htmlFor="product-search" className="mb-1 block text-sm font-medium">Search products</label>
          <form onSubmit={submitSearch} className="flex gap-2">
            <input
              id="product-search"
              type="search"
              value={searchTerm}
              autoComplete="off"
              aria-autocomplete="list"
              aria-expanded={focused && suggestionsOpen && showSuggestions}
              aria-controls={suggestionsId}
              aria-activedescendant={activeSuggestionIndex >= 0 ? `${suggestionsId}-${activeSuggestionIndex}` : undefined}
              onFocus={() => {
                setFocused(true);
                setSuggestionsOpen(true);
              }}
              onBlur={() => setFocused(false)}
              onKeyDown={(event) => {
                if (event.key === 'Escape') setSuggestionsOpen(false);
                if (!suggestions.length || !suggestionsOpen) return;
                if (event.key === 'ArrowDown') {
                  event.preventDefault();
                  setActiveSuggestion((index) => (index + 1) % suggestions.length);
                } else if (event.key === 'ArrowUp') {
                  event.preventDefault();
                  setActiveSuggestion((index) => index <= 0 ? suggestions.length - 1 : index - 1);
                } else if (event.key === 'Enter' && activeSuggestionIndex >= 0) {
                  event.preventDefault();
                  document.getElementById(`${suggestionsId}-${activeSuggestionIndex}`)?.click();
                }
              }}
              onChange={(event) => {
                const nextSearch = event.target.value;
                if (!isSearchControlled) setDraftSearch(nextSearch);
                setActiveSuggestion(-1);
                setSuggestionsOpen(true);
                onSearchDraftChange?.(nextSearch);
              }}
              className="min-w-0 flex-1 rounded border border-slate-300 px-3 py-2 text-sm focus:border-teal-700 focus:outline-none focus:ring-1 focus:ring-teal-700"
              placeholder="Search by product name"
            />
            <button type="submit" className="rounded bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800">
              Search
            </button>
          </form>
          {focused && suggestionsOpen && showSuggestions && (
            <ul
              id={suggestionsId}
              role="listbox"
              aria-label="Product suggestions"
              className="absolute z-20 mt-1 max-h-56 w-full overflow-auto rounded border border-slate-200 bg-white shadow-lg"
            >
              {suggestionsPending ? (
                <li className="px-3 py-2 text-sm text-slate-500">Loading suggestions...</li>
              ) : suggestionsError ? (
                <li role="alert" className="px-3 py-2 text-sm text-red-700">Could not load product suggestions.</li>
              ) : suggestions.map((product, index) => (
                <li key={product.id}>{renderSuggestion(product, index)}</li>
              ))}
              {!suggestionsPending && !suggestionsError && suggestions.length === 0 && (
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
            onChange={(event) => onCategoryChange?.(event.target.value)}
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
            onChange={(event) => onSortChange?.(event.target.value)}
            className="w-full rounded border border-slate-300 bg-white px-3 py-2 text-sm"
          >
            {sortOptions.map((option) => (
              <option key={option.value} value={option.value}>{option.label}</option>
            ))}
          </select>
        </div>
        {extraFilters}
        {canClearFilters && onClearFilters && (
          <div className="flex items-end">
            <button
              type="button"
              onClick={onClearFilters}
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
