import type { ComponentType } from 'react';
import { createBrowserRouter, RouterProvider, type RouteObject } from 'react-router';
import { AppLayout } from '@/components/layout/AppLayout';
import { AuthLayout } from '@/components/layout/AuthLayout';
import { PageLoader } from '@/components/shared/PageLoader';
import { IS_DEMO, ROUTES } from '@/config/constants';
import type { Permission } from '@/config/permissions';
import Login from '@/pages/Login';
import NotFound from '@/pages/NotFound';
import RouteError from '@/pages/RouteError';
import { PermissionRoute } from './PermissionRoute';
import { ProtectedRoute } from './ProtectedRoute';

/** Loads the code of a page when it is opened for the first time. */
const page = (path: string, load: () => Promise<{ default: ComponentType }>): RouteObject => ({
  path,
  lazy: async () => ({ Component: (await load()).default }),
});

const guarded = (permission: Permission, ...children: RouteObject[]): RouteObject => ({
  element: <PermissionRoute permission={permission} />,
  children,
});

// The sample accounts have no passwords, so these pages only exist with a real server.
const accountPages: RouteObject[] = IS_DEMO
  ? []
  : [
      page(ROUTES.REGISTER, () => import('@/pages/Register')),
      page(ROUTES.FORGOT_PASSWORD, () => import('@/pages/ForgotPassword')),
      page(ROUTES.RESET_PASSWORD, () => import('@/pages/ResetPassword')),
    ];

const router = createBrowserRouter([
  {
    errorElement: <RouteError />,
    HydrateFallback: PageLoader,
    children: [
      {
        element: <AuthLayout />,
        children: [{ path: ROUTES.LOGIN, element: <Login /> }, ...accountPages],
      },
      {
        element: <ProtectedRoute />,
        children: [
          {
            element: <AppLayout />,
            children: [
              guarded(
                'dashboard:view',
                page(ROUTES.DASHBOARD, () => import('@/pages/Dashboard'))
              ),
              guarded(
                'analytics:view',
                page(ROUTES.ANALYTICS, () => import('@/pages/Analytics'))
              ),
              guarded(
                'customers:view',
                page(ROUTES.CUSTOMERS, () => import('@/pages/Customers')),
                page(`${ROUTES.CUSTOMERS}/:id`, () => import('@/pages/CustomerProfile'))
              ),
              guarded(
                'orders:view',
                page(ROUTES.ORDERS, () => import('@/pages/Orders'))
              ),
              guarded(
                'tasks:view',
                page(ROUTES.TASKS, () => import('@/pages/Tasks'))
              ),
              guarded(
                'users:view',
                page(ROUTES.USERS, () => import('@/pages/Users'))
              ),
              guarded(
                'settings:view',
                page(ROUTES.SETTINGS, () => import('@/pages/Settings'))
              ),
            ],
          },
        ],
      },
      { path: '*', element: <NotFound /> },
    ],
  },
]);

export function AppRouter() {
  return <RouterProvider router={router} />;
}
