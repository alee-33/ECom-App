import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Spinner from '../components/Spinner';
import ForbiddenPage from '../components/ForbiddenPage';

export default function ProtectedRoute() {
  const status = useSelector((state) => state.auth.status);
  const location = useLocation();

  if (status === 'loading' || status === 'loggingOut') return <Spinner />;
  if (status === 'guest') {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }
  if (status === 'admin') return <ForbiddenPage />;
  return <Outlet />;
}
