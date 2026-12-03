import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import type { User } from '@/types';
import * as authService from '@/services/authService';
import { currentUser } from '@/data/mockData';

interface AuthContextValue {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string, rememberMe?: boolean) => Promise<void>;
  signup: (fullName: string, companyName: string, email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const session = authService.getStoredSession();
    if (session) setUser(session.user);
    setIsLoading(false);
  }, []);

  const login = useCallback(async (email: string, password: string, rememberMe?: boolean) => {
    const { user: loggedInUser } = await authService.login({ email, password, rememberMe });
    setUser(loggedInUser);
  }, []);

  const signup = useCallback(async (fullName: string, companyName: string, email: string, password: string) => {
    const { user: newUser } = await authService.signup({ fullName, companyName, email, password });
    setUser(newUser);
  }, []);

  const logout = useCallback(() => {
    authService.logout();
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: !!user, isLoading, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

// Convenience fallback used purely for display purposes in mock UI
export const fallbackUser = currentUser;
