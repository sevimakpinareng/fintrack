import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { authApi } from '../api/endpoints';
import { setUnauthorizedHandler } from '../api/client';
import type { User } from '../../types';
import { clearStoredToken, getStoredToken, setStoredToken } from './storage';

interface AuthContextValue {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  // Start in "loading" only if we have a token to validate on boot.
  const [isLoading, setIsLoading] = useState<boolean>(() => Boolean(getStoredToken()));

  const logout = useCallback(() => {
    clearStoredToken();
    setUser(null);
  }, []);

  // A 401 from any request clears the session; routing reacts to user === null.
  useEffect(() => {
    setUnauthorizedHandler(() => setUser(null));
  }, []);

  // On first load, if a token exists, confirm it and hydrate the user.
  useEffect(() => {
    if (!getStoredToken()) return;
    let active = true;
    authApi
      .me()
      .then(({ user }) => active && setUser(user))
      .catch(() => active && clearStoredToken())
      .finally(() => active && setIsLoading(false));
    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const { user, token } = await authApi.login(email, password);
    setStoredToken(token);
    setUser(user);
  }, []);

  const register = useCallback(async (email: string, password: string) => {
    const { user, token } = await authApi.register(email, password);
    setStoredToken(token);
    setUser(user);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isLoading,
      login,
      register,
      logout,
    }),
    [user, isLoading, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
}
