import {
  REMOVE_TOAST,
  RESET_FILTERS,
  SET_CATEGORY,
  SET_SEARCH,
  SET_SORT,
  SHOW_TOAST,
} from './actionTypes';

export const setSearch = (search) => ({ type: SET_SEARCH, payload: search });
export const setCategory = (categoryId) => ({ type: SET_CATEGORY, payload: categoryId });
export const setSort = (sort) => ({ type: SET_SORT, payload: sort });
export const resetFilters = () => ({ type: RESET_FILTERS });
export const showToast = (message, type = 'success') => ({
  type: SHOW_TOAST,
  payload: { id: crypto.randomUUID(), message, type },
});
export const removeToast = (id) => ({ type: REMOVE_TOAST, payload: id });
