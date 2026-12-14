import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Spinner from '../components/Spinner';

export default function GuestOnlyRoute() {
  const status = useSelector((state) => state.auth.status);
  const location = useLocation();

  if (status === 'loading') return <Spinner />;
  if (status === 'admin') return <Navigate to="/admin" replace />;
  if (status === 'customer') {
    const from = location.state?.from;
    const destination = from?.pathname
      ? `${from.pathname}${from.search ?? ''}`
      : '/';
    return <Navigate to={destination} replace />;
  }
  return <Outlet />;
}
