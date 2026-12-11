
import { Link, Outlet, useNavigation } from 'react-router-dom';
import Spinner from '../components/Spinner';
import { useCart } from '../context/CartContext';

export default function MainLayout() {
  const navigation = useNavigation();
  const isLoading = navigation.state === 'loading';

  const { totalItems } = useCart();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">

          <Link to="/" className="text-lg font-semibold">
            My Store
          </Link>

          <Link
            to="/cart"
            className="rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800"
          >
            Cart ({totalItems})
          </Link>

        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8">
        {isLoading ? <Spinner /> : <Outlet />}
      </main>
    </div>
  );
}
