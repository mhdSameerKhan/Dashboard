import { createContext, useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { authApi } from '@/api';
import { refreshSession, setAccessToken, setSessionEndHandler } from '@/api/client';
import type { Session, User } from '@/types';

interface AuthContextValue {
  user: User | null;
  /** True until it is known whether the visitor is still signed in from last time. */
  isLoading: boolean;
  /** True after "Sign out". The next person then starts fresh instead of on the last page. */
  hasSignedOut: boolean;
  login: (input: { email: string; password: string; rememberMe: boolean }) => Promise<void>;
  register: (input: Parameters<typeof authApi.register>[0]) => Promise<void>;
  logout: () => Promise<void>;
  /** Shows a changed profile everywhere without loading the page again. */
  setUser: (user: User) => void;
}

export const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasSignedOut, setHasSignedOut] = useState(false);

  // The refresh cookie from the last visit, if there is one, brings back the session.
  useEffect(() => {
    let isCurrent = true;
    setSessionEndHandler(() => setUser(null));

    refreshSession()
      .then(() => authApi.me())
      .then(
        (answer) => isCurrent && setUser(answer.user),
        () => undefined
      )
      .finally(() => isCurrent && setIsLoading(false));

    return () => {
      isCurrent = false;
    };
  }, []);

  const start = useCallback((session: Session) => {
    setAccessToken(session.accessToken);
    setUser(session.user);
    setHasSignedOut(false);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isLoading,
      hasSignedOut,
      setUser,
      login: async (input) => start(await authApi.login(input)),
      register: async (input) => start(await authApi.register(input)),
      logout: async () => {
        // Signing out always works here, even when the server cannot be reached.
        await authApi.logout().catch(() => undefined);
        setAccessToken(null);
        setHasSignedOut(true);
        setUser(null);
      },
    }),
    [user, isLoading, hasSignedOut, start]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
