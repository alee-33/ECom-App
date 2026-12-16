import { Navigate, Outlet } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Spinner from '../components/Spinner';

export default function StorefrontRoute() {
  const status = useSelector((state) => state.auth.status);

  if (status === 'loading' || status === 'loggingOut') {
    return <Spinner label="Checking your account..." />;
  }
  if (status === 'admin') return <Navigate to="/admin" replace />;
  return <Outlet />;
}
