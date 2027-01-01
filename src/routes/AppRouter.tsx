import { createBrowserRouter, RouterProvider } from 'react-router';
import { AppLayout } from '@/components/layout/AppLayout';
import { AuthLayout } from '@/components/layout/AuthLayout';
import { ProtectedRoute } from './ProtectedRoute';
import { RoleRoute } from './RoleRoute';
import Dashboard from '@/pages/Dashboard';
import Login from '@/pages/Login';
import Register from '@/pages/Register';
import ForgotPassword from '@/pages/ForgotPassword';
import ResetPassword from '@/pages/ResetPassword';
import Unauthorized from '@/pages/Unauthorized';
import NotFound from '@/pages/NotFound';
import Users from '@/pages/Users';
import CustomersList from '@/pages/customers/CustomersList';
import CustomerProfile from '@/pages/customers/CustomerProfile';

// ─── Route Configuration ─────────────────────────────────────────────────────

const router = createBrowserRouter([
  // Auth routes (no sidebar/navbar)
  {
    element: <AuthLayout />,
    children: [
      { path: '/login', element: <Login /> },
      { path: '/register', element: <Register /> },
      { path: '/forgot-password', element: <ForgotPassword /> },
      { path: '/reset-password/:token', element: <ResetPassword /> },
    ],
  },

  // Protected app routes (sidebar + navbar)
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <AppLayout />,
        children: [
          // ── Accessible to all authenticated users ────────────────────
          { index: true, element: <Dashboard /> },
          { path: '/unauthorized', element: <Unauthorized /> },

          // ── Customers (Contacts) — requires contacts:view ────────────
          {
            element: <RoleRoute permissions={['contacts:view']} />,
            children: [
              { path: '/customers', element: <CustomersList /> },
              { path: '/customers/:id', element: <CustomerProfile /> },
            ],
          },

          // Future routes — all roles with companies:view can access
          // { path: '/companies', element: <Companies /> },

          // Future routes — all roles with deals:view can access
          // { path: '/deals', element: <Deals /> },

          // Future routes — all roles with tasks:view can access
          // { path: '/tasks', element: <Tasks /> },

          // ── Analytics — requires analytics:view ──────────────────────
          // {
          //   element: <RoleRoute permissions={['analytics:view']} />,
          //   children: [
          //     { path: '/analytics', element: <Analytics /> },
          //   ],
          // },

          // ── Settings — requires settings:view ────────────────────────
          // {
          //   element: <RoleRoute permissions={['settings:view']} />,
          //   children: [
          //     { path: '/settings', element: <Settings /> },
          //   ],
          // },

          // ── User Management — admin only ─────────────────────────────
          {
            element: <RoleRoute permissions={['users:view']} />,
            children: [
              { path: '/users', element: <Users /> },
            ],
          },
        ],
      },
    ],
  },

  // 404
  { path: '*', element: <NotFound /> },
]);

// ─── Component ────────────────────────────────────────────────────────────────

export function AppRouter() {
  return <RouterProvider router={router} />;
}
