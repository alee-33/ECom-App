
import { Suspense } from 'react';
import { Link, Outlet } from 'react-router-dom';
import { useSelector } from 'react-redux';
import ToastContainer from '../components/ToastContainer';
import Spinner from '../components/Spinner';
import UserMenu from '../components/UserMenu';
import { useCartCount } from '../hooks/useCart';

export default function MainLayout() {
  const resetKey = useSelector((state) => state.ui.resetKey);
  const { data: totalItems = 0 } = useCartCount();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <ToastContainer />
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4">
          <Link to="/" className="text-lg font-semibold">
            My Store
          </Link>

          <div className="flex items-center gap-5">
            <Link
              to="/cart"
              className="rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800"
            >
              Cart ({totalItems})
            </Link>
            <UserMenu />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8">
        <Suspense fallback={<Spinner />}>
          <Outlet key={resetKey} />
        </Suspense>
      </main>
    </div>
  );
}
