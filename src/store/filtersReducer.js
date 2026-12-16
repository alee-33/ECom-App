import {
  HYDRATE_FILTERS,
  RESET_APP,
  RESET_FILTERS,
  SET_CATEGORY,
  SET_PAGE,
  SET_SEARCH,
  SET_SORT,
} from './actionTypes';

export const defaultFilters = { search: '', categoryId: '', sort: 'newest', page: 1 };

export function filtersReducer(state = defaultFilters, action) {
  switch (action.type) {
    case SET_SEARCH:
      return { ...state, search: action.payload, page: 1 };
    case SET_CATEGORY:
      return { ...state, categoryId: action.payload, page: 1 };
    case SET_SORT:
      return { ...state, sort: action.payload, page: 1 };
    case SET_PAGE:
      return {
        ...state,
        page: Number.isInteger(action.payload) && action.payload >= 1 ? action.payload : 1,
      };
    case RESET_FILTERS:
    case RESET_APP:
      return defaultFilters;
    case HYDRATE_FILTERS:
      return { ...defaultFilters, ...action.payload };
    default:
      return state;
  }
}
