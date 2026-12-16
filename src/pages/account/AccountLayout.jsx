import { Suspense } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Spinner from '../../components/Spinner';

const links = [
  { to: '/account/profile', label: 'Profile' },
  { to: '/account/orders', label: 'Orders' },
  { to: '/account/wishlist', label: 'Wishlist' },
];

export default function AccountLayout() {
  const resetKey = useSelector((state) => state.ui.resetKey);

  return (
    <div className="space-y-6">
      <nav aria-label="Customer account" className="flex flex-wrap gap-2 rounded-lg border border-slate-200 bg-white p-2">
        {links.map((link) => (
          <NavLink key={link.to} to={link.to} className={({ isActive }) =>
            `rounded px-4 py-2 text-sm font-medium ${isActive ? 'bg-teal-700 text-white' : 'text-slate-600 hover:bg-slate-100'}`
          }>{link.label}</NavLink>
        ))}
      </nav>
      <Suspense fallback={<Spinner />}>
        <Outlet key={resetKey} />
      </Suspense>
    </div>
  );
}
