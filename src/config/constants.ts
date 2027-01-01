// ─── Application Constants ────────────────────────────────────────────────────

export const APP_NAME = import.meta.env.VITE_APP_NAME || 'CRM';
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api';

// ─── LocalStorage Keys ───────────────────────────────────────────────────────

export const STORAGE_KEYS = {
  THEME: 'crm_theme',
  SIDEBAR_COLLAPSED: 'crm_sidebar_collapsed',
} as const;

// ─── Route Paths ──────────────────────────────────────────────────────────────

export const ROUTES = {
  HOME: '/',
  DASHBOARD: '/',
  LOGIN: '/login',
  REGISTER: '/register',
  FORGOT_PASSWORD: '/forgot-password',
  RESET_PASSWORD: '/reset-password/:token',
  UNAUTHORIZED: '/unauthorized',
  CONTACTS: '/customers',
  COMPANIES: '/companies',
  DEALS: '/deals',
  TASKS: '/tasks',
  SETTINGS: '/settings',
} as const;

// ─── Pagination Defaults ──────────────────────────────────────────────────────

export const PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_PAGE_SIZE: 10,
  PAGE_SIZE_OPTIONS: [10, 25, 50, 100],
} as const;
