import { createContext, useCallback, useEffect, useState, type ReactNode } from 'react';
import { setAccessToken } from '@/api/axios';
import {
  loginApi,
  registerApi,
  logoutApi,
  getMeApi,
  forgotPasswordApi,
  resetPasswordApi,
} from '@/api/auth.api';
import type {
  AuthState,
  LoginCredentials,
  RegisterCredentials,
  ForgotPasswordCredentials,
  ResetPasswordCredentials,
} from '@/types/auth.types';

// ─── Context Value ────────────────────────────────────────────────────────────

interface AuthContextValue extends AuthState {
  login: (credentials: LoginCredentials) => Promise<void>;
  register: (credentials: RegisterCredentials) => Promise<void>;
  logout: () => Promise<void>;
  forgotPassword: (credentials: ForgotPasswordCredentials) => Promise<string>;
  resetPassword: (token: string, credentials: ResetPasswordCredentials) => Promise<string>;
}

// ─── Context ──────────────────────────────────────────────────────────────────

export const AuthContext = createContext<AuthContextValue | undefined>(undefined);

// ─── Provider ─────────────────────────────────────────────────────────────────

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [state, setState] = useState<AuthState>({
    user: null,
    token: null,
    isAuthenticated: false,
    isLoading: true,
  });

  // ─── Bootstrap: Try to restore session on mount ────────────────────────────
  // Uses the httpOnly refresh cookie to get a new access token + user profile.
  useEffect(() => {
    let cancelled = false;

    async function bootstrap() {
      try {
        // Try to get the current user — the interceptor will use the refresh
        // cookie to obtain a new access token if needed.
        const { user } = await getMeApi();

        if (!cancelled) {
          setState({
            user,
            token: null, // Access token is in memory via setAccessToken
            isAuthenticated: true,
            isLoading: false,
          });
        }
      } catch {
        // No valid session — user needs to log in
        if (!cancelled) {
          setAccessToken(null);
          setState({
            user: null,
            token: null,
            isAuthenticated: false,
            isLoading: false,
          });
        }
      }
    }

    bootstrap();

    return () => {
      cancelled = true;
    };
  }, []);

  // ─── Login ─────────────────────────────────────────────────────────────────

  const login = useCallback(async (credentials: LoginCredentials) => {
    const { user, accessToken } = await loginApi(credentials);

    setAccessToken(accessToken);
    setState({
      user,
      token: accessToken,
      isAuthenticated: true,
      isLoading: false,
    });
  }, []);

  // ─── Register ──────────────────────────────────────────────────────────────

  const register = useCallback(async (credentials: RegisterCredentials) => {
    const { user, accessToken } = await registerApi(credentials);

    setAccessToken(accessToken);
    setState({
      user,
      token: accessToken,
      isAuthenticated: true,
      isLoading: false,
    });
  }, []);

  // ─── Logout ────────────────────────────────────────────────────────────────

  const logout = useCallback(async () => {
    try {
      await logoutApi();
    } catch {
      // Logout API might fail if token is already expired — that's fine
    } finally {
      setAccessToken(null);
      setState({
        user: null,
        token: null,
        isAuthenticated: false,
        isLoading: false,
      });
    }
  }, []);

  // ─── Forgot Password ──────────────────────────────────────────────────────

  const forgotPassword = useCallback(async (credentials: ForgotPasswordCredentials) => {
    return await forgotPasswordApi(credentials);
  }, []);

  // ─── Reset Password ───────────────────────────────────────────────────────

  const resetPassword = useCallback(async (token: string, credentials: ResetPasswordCredentials) => {
    return await resetPasswordApi(token, credentials);
  }, []);

  return (
    <AuthContext.Provider
      value={{ ...state, login, register, logout, forgotPassword, resetPassword }}
    >
      {children}
    </AuthContext.Provider>
  );
}
