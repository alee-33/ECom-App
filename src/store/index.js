import { combineReducers, createStore } from 'redux';
import { authReducer } from './authReducer';
import { filtersReducer } from './filtersReducer';
import { uiReducer } from './uiReducer';
import { parseFilters } from '../utils/filterParams';

const rootReducer = combineReducers({
  filters: filtersReducer,
  ui: uiReducer,
  auth: authReducer,
});
const preloadedState = {
  filters: parseFilters(window.location.search),
  ui: { toasts: [], resetKey: 0 },
  auth: { status: 'loading', user: null, profile: null },
};

export const store = createStore(rootReducer, preloadedState);