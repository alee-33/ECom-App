import { Suspense } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Spinner from '../components/Spinner';
import ToastContainer from '../components/ToastContainer';
import UserMenu from '../components/UserMenu';

const links = [
  { to: '/admin/dashboard', label: 'Dashboard' },
  { to: '/admin/products', label: 'Products' },
  { to: '/admin/categories', label: 'Categories' },
  { to: '/admin/orders', label: 'Orders' },
  { to: '/admin/customers', label: 'Customers' },
  { to: '/admin/products/new', label: 'Add product' },
];

export default function AdminLayout() {
  const resetKey = useSelector((state) => state.ui.resetKey);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <ToastContainer />
      <header className="border-b border-slate-200 bg-white">
        <nav className="mx-auto flex max-w-6xl items-center justify-between gap-6 px-4 py-3">
          <span className="font-semibold">Store admin</span>
          <div className="flex flex-wrap gap-2">
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end
                className={({ isActive }) =>
                  `rounded px-4 py-2 text-sm font-medium ${
                    isActive
                      ? 'bg-teal-700 text-white'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </div>
          <UserMenu />
        </nav>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8">
        <Suspense fallback={<Spinner />}>
          <Outlet key={resetKey} />
        </Suspense>
      </main>
    </div>
  );
}