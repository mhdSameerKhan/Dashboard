import axios, { type AxiosRequestConfig, type InternalAxiosRequestConfig } from 'axios';
import { API_BASE_URL, IS_DEMO } from '@/config/constants';
import type { ApiResponse } from '@/types';

export const apiClient = axios.create({
  baseURL: `${API_BASE_URL}`,
  timeout: 15_000,
  withCredentials: true, // the refresh token travels in an httpOnly cookie
});

if (IS_DEMO) {
  // Without an API address, requests are answered from sample data inside the browser.
  apiClient.defaults.adapter = async (config) => {
    const { answer } = await import('@/demo/server');
    return answer(config);
  };
}

// ─── Access token ─────────────────────────────────────────────────────────────
// Kept in memory only, so other scripts cannot read it from the browser's storage.

let accessToken: string | null = null;

export function setAccessToken(token: string | null): void {
  accessToken = token;
}

apiClient.interceptors.request.use((config) => {
  if (accessToken) config.headers.Authorization = `Bearer ${accessToken}`;
  return config;
});

// ─── Silent sign-in ───────────────────────────────────────────────────────────
// A refresh token works only once. Requests that fail together share one refresh, and the lock
// makes tabs that refresh at the same time wait for each other.

let refreshing: Promise<string> | null = null;
let onSessionEnd: () => void = () => {};

/** Called when the session has ended and cannot be renewed. */
export function setSessionEndHandler(handler: () => void): void {
  onSessionEnd = handler;
}

async function requestToken(): Promise<string> {
  const response =
    await apiClient.post<ApiResponse<{ accessToken: string }>>('/auth/refresh-token');
  setAccessToken(response.data.data.accessToken);
  return response.data.data.accessToken;
}

export function refreshSession(): Promise<string> {
  refreshing ??= (
    navigator.locks ? navigator.locks.request('refresh-token', requestToken) : requestToken()
  ).finally(() => {
    refreshing = null;
  });
  return refreshing;
}

/** These answer 401 for their own reasons, such as a wrong password. */
const NO_RETRY = ['/auth/login', '/auth/register', '/auth/refresh-token', '/auth/logout'];

apiClient.interceptors.response.use(undefined, async (error) => {
  const request = error.config as (InternalAxiosRequestConfig & { isRetry?: boolean }) | undefined;

  if (
    error.response?.status !== 401 ||
    !request ||
    request.isRetry ||
    NO_RETRY.includes(request.url ?? '')
  ) {
    throw error;
  }

  try {
    await refreshSession();
  } catch {
    setAccessToken(null);
    onSessionEnd();
    throw error;
  }

  request.isRetry = true;
  return apiClient(request);
});

// ─── Requests ─────────────────────────────────────────────────────────────────

async function send<T>(config: AxiosRequestConfig): Promise<T> {
  const response = await apiClient.request<ApiResponse<T>>(config);
  return response.data.data;
}

export const http = {
  get: <T>(url: string, params?: object) => send<T>({ method: 'get', url, params }),
  post: <T = void>(url: string, data?: object) => send<T>({ method: 'post', url, data }),
  patch: <T = void>(url: string, data: object) => send<T>({ method: 'patch', url, data }),
  delete: (url: string) => send<void>({ method: 'delete', url }),
};
