import { useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useLocation, useNavigate } from 'react-router-dom';
import { filtersReducer } from '../store/filtersReducer';
import {
  hydrateFilters,
  resetFilters,
  setCategory,
  setPage,
  setSearch,
  setSort,
} from '../store/actions';
import { buildSearch } from '../utils/filterParams';

export function useStorefrontFilterActions() {
  const filters = useSelector((state) => state.filters);
  const dispatch = useDispatch();
  const location = useLocation();
  const navigate = useNavigate();
  const currentUrl = `${location.pathname}${location.search}`;

  const applyAction = useCallback((action, { pathname = location.pathname, replace = false } = {}) => {
    const nextFilters = filtersReducer(filters, action);
    dispatch(action);

    const nextUrl = `${pathname}${buildSearch(nextFilters)}`;
    if (nextUrl !== currentUrl) navigate(nextUrl, { replace });
    return nextFilters;
  }, [currentUrl, dispatch, filters, location.pathname, navigate]);

  const changeSearch = useCallback((value, options) => {
    applyAction(setSearch(value), options);
  }, [applyAction]);
  const changeCategory = useCallback((value) => applyAction(setCategory(value)), [applyAction]);
  const changeSort = useCallback((value) => applyAction(setSort(value)), [applyAction]);
  const changePage = useCallback((value) => applyAction(setPage(value)), [applyAction]);
  const clearFilters = useCallback(() => applyAction(resetFilters()), [applyAction]);
  const correctPage = useCallback((page) => {
    const nextFilters = { ...filters, page };
    const action = hydrateFilters(nextFilters);
    dispatch(action);

    const nextUrl = `${location.pathname}${buildSearch(nextFilters)}`;
    if (nextUrl !== currentUrl) navigate(nextUrl, { replace: true });
  }, [currentUrl, dispatch, filters, location.pathname, navigate]);

  return {
    changeSearch,
    changeCategory,
    changeSort,
    changePage,
    clearFilters,
    correctPage,
  };
}
