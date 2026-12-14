import { combineReducers, createStore } from 'redux';
import { authReducer } from './authReducer';
import { defaultFilters, filtersReducer } from './filtersReducer';
import { uiReducer } from './uiReducer';

const rootReducer = combineReducers({
  filters: filtersReducer,
  ui: uiReducer,
  auth: authReducer,
});
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const validSorts = ['newest', 'price_asc', 'price_desc'];

function getInitialFilters(search) {
  const params = new URLSearchParams(search);
  const category = params.get('category') ?? '';
  const sort = params.get('sort') ?? '';
  return {
    search: params.get('q') ?? '',
    categoryId: UUID_PATTERN.test(category) ? category : '',
    sort: validSorts.includes(sort) ? sort : defaultFilters.sort,
  };
}

const preloadedState = {
  filters: getInitialFilters(window.location.search),
  ui: { toasts: [] },
  auth: { status: 'loading', user: null, profile: null },
};

export const store = createStore(rootReducer, preloadedState);