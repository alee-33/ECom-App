import { useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useLocation, useNavigate } from 'react-router-dom';
import { hydrateFilters } from '../store/actions';
import { buildSearch, filtersMatch, parseFilters } from '../utils/filterParams';

export function useStorefrontFiltersUrl() {
  const filters = useSelector((state) => state.filters);
  const filtersRef = useRef(filters);
  const dispatch = useDispatch();
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    filtersRef.current = filters;
  }, [filters]);

  useEffect(() => {
    const parsedFilters = parseFilters(location.search);
    if (!filtersMatch(filtersRef.current, parsedFilters)) {
      dispatch(hydrateFilters(parsedFilters));
    }

    const canonicalSearch = buildSearch(parsedFilters);
    if (canonicalSearch !== location.search) {
      navigate(`${location.pathname}${canonicalSearch}`, { replace: true });
    }
  }, [dispatch, location.pathname, location.search, navigate]);
}
