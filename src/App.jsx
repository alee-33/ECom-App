
import { createBrowserRouter, Navigate, RouterProvider } from 'react-router-dom';

import MainLayout from './layouts/MainLayout';
import AdminLayout from './layouts/AdminLayout';
import Spinner from './components/Spinner';
import ErrorPage from './components/ErrorPage';
import NotFoundPage from './pages/NotFoundPage';

import HomePage, { loader as homeLoader } from './pages/HomePage';
import ProductDetailPage, {
  loader as productDetailLoader,
} from './pages/ProductDetailPage';
import CartPage from './pages/CartPage';

import { CartProvider } from './context/CartContext';

import AdminProductsPage, {
  loader as productsLoader,
  action as productsAction,
} from './pages/admin/AdminProductsPage';

import AdminProductFormPage, {
  loader as productFormLoader,
  action as productFormAction,
} from './pages/admin/AdminProductFormPage';

import AdminCategoriesPage, {
  loader as categoriesLoader,
  action as categoriesAction,
} from './pages/admin/AdminCategoriesPage';

const router = createBrowserRouter([
  {
    path: '/',
    element: <MainLayout />,
    hydrateFallbackElement: <Spinner />,
    children: [
      {
        errorElement: <ErrorPage />,
        children: [
          {
            index: true,
            element: <HomePage />,
            loader: homeLoader,
          },
          {
            path: 'products/:id',
            element: <ProductDetailPage />,
            loader: productDetailLoader,
          },
          {
            path: 'cart',
            element: <CartPage />,
          },
        ],
      },
    ],
  },

  {
    path: '/admin',
    element: <AdminLayout />,
    hydrateFallbackElement: <Spinner />,
    children: [
      {
        errorElement: <ErrorPage />,
        children: [
          {
            index: true,
            element: <Navigate to="products" replace />,
          },
          {
            path: 'products',
            element: <AdminProductsPage />,
            loader: productsLoader,
            action: productsAction,
          },
          {
            path: 'products/new',
            element: <AdminProductFormPage />,
            loader: productFormLoader,
            action: productFormAction,
          },
          {
            path: 'products/:id/edit',
            element: <AdminProductFormPage />,
            loader: productFormLoader,
            action: productFormAction,
          },
          {
            path: 'categories',
            element: <AdminCategoriesPage />,
            loader: categoriesLoader,
            action: categoriesAction,
          },
        ],
      },
    ],
  },

  {
    path: '*',
    element: <NotFoundPage />,
  },
]);

export default function App() {
  return (
    <CartProvider>
      <RouterProvider router={router} />
    </CartProvider>
  );
}
