import { lazy, Suspense } from 'react';
import { createBrowserRouter, Outlet, RouterProvider } from 'react-router-dom';
import { useSelector } from 'react-redux';

import MainLayout from './layouts/MainLayout';
import HomePage from './pages/HomePage';
import AdminRoute from './routes/AdminRoute';
import GuestOnlyRoute from './routes/GuestOnlyRoute';
import ProtectedRoute from './routes/ProtectedRoute';
import StorefrontRoute from './routes/StorefrontRoute';
import { useAuthListener } from './hooks/useAuthListener';
import ErrorPage from './components/ErrorPage';
import Spinner from './components/Spinner';

const ProductDetailPage = lazy(() => import('./pages/ProductDetailPage'));
const SearchResultsPage = lazy(() => import('./pages/SearchResultsPage'));
const CartPage = lazy(() => import('./pages/CartPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));
const LoginPage = lazy(() => import('./pages/LoginPage'));
const RegisterPage = lazy(() => import('./pages/RegisterPage'));
const AuthCallbackPage = lazy(() => import('./pages/AuthCallbackPage'));
const BlockedAccountPage = lazy(() => import('./pages/BlockedAccountPage'));
const CheckoutPage = lazy(() => import('./pages/CheckoutPage'));
const AccountLayout = lazy(() => import('./pages/account/AccountLayout'));
const ProfilePage = lazy(() => import('./pages/account/ProfilePage'));
const OrdersPage = lazy(() => import('./pages/account/OrdersPage'));
const WishlistPage = lazy(() => import('./pages/account/WishlistPage'));
const AdminLayout = lazy(() => import('./layouts/AdminLayout'));
const AdminDashboardPage = lazy(() => import('./pages/admin/AdminDashboardPage'));
const AdminOrdersPage = lazy(() => import('./pages/admin/AdminOrdersPage'));
const AdminCustomersPage = lazy(() => import('./pages/admin/AdminCustomersPage'));
const AdminProductsPage = lazy(() => import('./pages/admin/AdminProductsPage'));
const AdminProductFormPage = lazy(() => import('./pages/admin/AdminProductFormPage'));
const AdminCategoriesPage = lazy(() => import('./pages/admin/AdminCategoriesPage'));

function AuthRouteBoundary() {
  const authStatus = useSelector((state) => state.auth.status);

  if (authStatus === 'loading' || authStatus === 'loggingOut') return <Spinner />;
  if (authStatus === 'blocked') {
    return (
      <Suspense fallback={<Spinner />}>
        <BlockedAccountPage />
      </Suspense>
    );
  }
  return <Outlet />;
}

const router = createBrowserRouter([{
  element: <AuthRouteBoundary />,
  children: [
  {
    path: '/',
    element: <StorefrontRoute />,
    errorElement: <ErrorPage />,
    children: [
      {
        element: <MainLayout />,
        children: [
          { index: true, element: <HomePage /> },
          { path: 'products', element: <SearchResultsPage /> },
          { path: 'products/:id', element: <ProductDetailPage /> },
          { path: 'cart', element: <CartPage /> },
          {
            element: <ProtectedRoute />,
            children: [
              { path: 'checkout', element: <CheckoutPage /> },
              {
                path: 'account',
                element: (
                  <Suspense fallback={<Spinner />}>
                    <AccountLayout />
                  </Suspense>
                ),
                children: [
                  { index: true, element: <ProfilePage /> },
                  { path: 'profile', element: <ProfilePage /> },
                  { path: 'orders', element: <OrdersPage /> },
                  { path: 'wishlist', element: <WishlistPage /> },
                ],
              },
            ],
          },
          { path: 'auth/callback', element: <AuthCallbackPage /> },
          {
            element: <GuestOnlyRoute />,
            children: [
              { path: 'login', element: <LoginPage /> },
              { path: 'register', element: <RegisterPage /> },
            ],
          },
        ],
      },
    ],
  },
  {
    element: <AdminRoute />,
    errorElement: <ErrorPage />,
    children: [
      {
        path: '/admin',
        element: (
          <Suspense fallback={<Spinner />}>
            <AdminLayout />
          </Suspense>
        ),
        children: [
          { index: true, element: <AdminDashboardPage /> },
          { path: 'dashboard', element: <AdminDashboardPage /> },
          { path: 'orders', element: <AdminOrdersPage /> },
          { path: 'customers', element: <AdminCustomersPage /> },
          { path: 'products', element: <AdminProductsPage /> },
          { path: 'products/new', element: <AdminProductFormPage key="new-product" /> },
          { path: 'products/:id/edit', element: <AdminProductFormPage /> },
          { path: 'categories', element: <AdminCategoriesPage /> },
        ],
      },
    ],
  },
  {
    path: '*',
    element: (
      <Suspense fallback={<Spinner />}>
        <NotFoundPage />
      </Suspense>
    ),
    errorElement: <ErrorPage />,
  },
  ],
}]);

export default function App() {
  useAuthListener();
  return <RouterProvider router={router} />;
}
