import { useEffect, useRef } from 'react';
import { Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Spinner from '../components/Spinner';

export default function GuestOnlyRoute() {
  const status = useSelector((state) => state.auth.status);
  const location = useLocation();
  const navigate = useNavigate();
  const returnedToOrigin = useRef(false);
  const isAuthenticated = status === 'admin' || status === 'customer';
  const cameByLink = Boolean(location.state?.cameByLink);

  useEffect(() => {
    if (!isAuthenticated || !cameByLink || returnedToOrigin.current) return;
    returnedToOrigin.current = true;
    navigate(-1);
  }, [cameByLink, isAuthenticated, navigate]);

  if (status === 'loading' || status === 'loggingOut') return <Spinner />;
  if (isAuthenticated && cameByLink) return <Spinner />;
  if (status === 'admin') return <Navigate to="/admin" replace />;
  if (status === 'customer') {
    const from = location.state?.from;
    const destination = typeof from === 'string'
      ? from
      : from?.pathname
      ? `${from.pathname}${from.search ?? ''}`
      : '/';
    return <Navigate to={destination} replace />;
  }
  return <Outlet />;
}
