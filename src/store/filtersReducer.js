import { RESET_FILTERS, SET_CATEGORY, SET_SEARCH, SET_SORT } from './actionTypes';

export const defaultFilters = { search: '', categoryId: '', sort: 'newest' };

export function filtersReducer(state = defaultFilters, action) {
  switch (action.type) {
    case SET_SEARCH:
      return { ...state, search: action.payload };
    case SET_CATEGORY:
      return { ...state, categoryId: action.payload };
    case SET_SORT:
      return { ...state, sort: action.payload };
    case RESET_FILTERS:
      return defaultFilters;
    default:
      return state;
  }
}
