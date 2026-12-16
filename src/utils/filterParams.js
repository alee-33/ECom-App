import { defaultFilters } from '../store/filtersReducer';

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const validSorts = ['newest', 'price_asc', 'price_desc'];

function getValidPage(value) {
  if (!/^\d+$/.test(value ?? '')) return 1;
  const page = Number(value);
  return Number.isSafeInteger(page) && page >= 1 ? page : 1;
}

export function parseFilters(search) {
  const params = new URLSearchParams(search);
  const category = params.get('category') ?? '';
  const sort = params.get('sort') ?? '';

  return {
    search: params.get('q') ?? params.get('search') ?? '',
    categoryId: UUID_PATTERN.test(category) ? category : '',
    sort: validSorts.includes(sort) ? sort : defaultFilters.sort,
    page: getValidPage(params.get('page')),
  };
}

export function buildSearch(filters) {
  const params = new URLSearchParams();
  if (filters.search) params.set('q', filters.search);
  if (filters.categoryId) params.set('category', filters.categoryId);
  if (filters.sort !== defaultFilters.sort) params.set('sort', filters.sort);
  if (filters.page > 1) params.set('page', String(filters.page));
  const search = params.toString();
  return search ? `?${search}` : '';
}

export function filtersMatch(left, right) {
  return left.search === right.search
    && left.categoryId === right.categoryId
    && left.sort === right.sort
    && left.page === right.page;
}
