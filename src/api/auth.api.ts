import apiClient from './axios';
import type { ApiResponse } from '@/types/api.types';
import type {
  AuthResponse,
  ForgotPasswordCredentials,
  LoginCredentials,
  RegisterCredentials,
  ResetPasswordCredentials,
  RefreshResponse,
  User,
} from '@/types/auth.types';

// ─── Auth API ─────────────────────────────────────────────────────────────────

export async function loginApi(credentials: LoginCredentials): Promise<AuthResponse> {
  const { data } = await apiClient.post<ApiResponse<AuthResponse>>('/auth/login', credentials);
  return data.data;
}

export async function registerApi(credentials: RegisterCredentials): Promise<AuthResponse> {
  const { data } = await apiClient.post<ApiResponse<AuthResponse>>('/auth/register', credentials);
  return data.data;
}

export async function logoutApi(): Promise<void> {
  await apiClient.post('/auth/logout');
}

export async function refreshTokenApi(): Promise<RefreshResponse> {
  const { data } = await apiClient.post<ApiResponse<RefreshResponse>>('/auth/refresh-token');
  return data.data;
}

export async function getMeApi(): Promise<{ user: User }> {
  const { data } = await apiClient.get<ApiResponse<{ user: User }>>('/auth/me');
  return data.data;
}

export async function forgotPasswordApi(credentials: ForgotPasswordCredentials): Promise<string> {
  const { data } = await apiClient.post<ApiResponse<null>>('/auth/forgot-password', credentials);
  return data.message;
}

export async function resetPasswordApi(token: string, credentials: ResetPasswordCredentials): Promise<string> {
  const { data } = await apiClient.post<ApiResponse<null>>(`/auth/reset-password/${token}`, credentials);
  return data.message;
}
