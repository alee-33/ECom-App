import {
  HYDRATE_FILTERS,
  REMOVE_TOAST,
  RESET_APP,
  RESET_FILTERS,
  RESTORE_AUTH_STATE,
  SET_CATEGORY,
  SET_LOGGING_OUT,
  SET_PAGE,
  SET_SEARCH,
  SET_SORT,
  SHOW_TOAST,
} from './actionTypes';

export const setSearch = (search) => ({ type: SET_SEARCH, payload: search });
export const setCategory = (categoryId) => ({ type: SET_CATEGORY, payload: categoryId });
export const setSort = (sort) => ({ type: SET_SORT, payload: sort });
export const setPage = (page) => ({ type: SET_PAGE, payload: page });
export const resetFilters = () => ({ type: RESET_FILTERS });
export const hydrateFilters = (filters) => ({ type: HYDRATE_FILTERS, payload: filters });
export const resetApp = () => ({ type: RESET_APP });
export const setLoggingOut = () => ({ type: SET_LOGGING_OUT });
export const restoreAuthState = (authState) => ({
  type: RESTORE_AUTH_STATE,
  payload: authState,
});
export const showToast = (message, type = 'success') => ({
  type: SHOW_TOAST,
  payload: { id: crypto.randomUUID(), message, type },
});
export const removeToast = (id) => ({ type: REMOVE_TOAST, payload: id });
