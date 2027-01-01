export const APP_NAME = import.meta.env.VITE_APP_NAME || 'Dashboard';
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '';

/**
 * Without an API address the app runs on sample data inside the browser (see src/demo), so it can
 * be tried and hosted without a server or a database.
 */
export const IS_DEMO = !import.meta.env.VITE_API_BASE_URL;

/** The currency that all amounts are shown in. */
export const CURRENCY = 'USD';

export const STORAGE_KEYS = {
  /** index.html reads this one too, before the first paint. */
  THEME: 'dashboard_theme',
  SIDEBAR_COLLAPSED: 'dashboard_sidebar_collapsed',
} as const;

export const ROUTES = {
  DASHBOARD: '/',
  ANALYTICS: '/analytics',
  CUSTOMERS: '/customers',
  ORDERS: '/orders',
  TASKS: '/tasks',
  USERS: '/users',
  SETTINGS: '/settings',
  LOGIN: '/login',
  REGISTER: '/register',
  FORGOT_PASSWORD: '/forgot-password',
  RESET_PASSWORD: '/reset-password/:token',
} as const;
