import React, { createContext, useContext, useEffect, useState } from 'react';
import { setAuthToken } from '@/lib/api';

export type UserRole = 'CREATOR' | 'BUSINESS';

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  profile_slug: string;
}

interface AuthContextValue {
  user: AuthUser | null;
  token: string | null;
  loading: boolean;
  login: (user: AuthUser, token: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const stored = globalThis?.localStorage?.getItem('plxyground_auth');
        if (stored) {
          const parsed = JSON.parse(stored) as { user: AuthUser; token: string };
          setUser(parsed.user);
          setToken(parsed.token);
          setAuthToken(parsed.token);
        }
      } catch {
        // ignore
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const login = async (nextUser: AuthUser, nextToken: string) => {
    setUser(nextUser);
    setToken(nextToken);
    setAuthToken(nextToken);
    try {
      globalThis?.localStorage?.setItem(
        'plxyground_auth',
        JSON.stringify({ user: nextUser, token: nextToken }),
      );
    } catch {
      // ignore
    }
  };

  const logout = async () => {
    setUser(null);
    setToken(null);
    setAuthToken(null);
    try {
      globalThis?.localStorage?.removeItem('plxyground_auth');
    } catch {
      // ignore
    }
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

