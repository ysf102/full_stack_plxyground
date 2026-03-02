import React, { createContext, useContext, useEffect, useState } from 'react';
import { api, setAdminToken } from './api';

interface AdminUser {
  id: number;
  email: string;
  role: string;
}

interface AdminContextValue {
  admin: AdminUser | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AdminContext = createContext<AdminContextValue | undefined>(undefined);

export const AdminProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [admin, setAdmin] = useState<AdminUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const stored = window.localStorage.getItem('plxyground_admin');
    if (stored) {
      const parsed = JSON.parse(stored) as { admin: AdminUser; token: string };
      setAdmin(parsed.admin);
      setToken(parsed.token);
      setAdminToken(parsed.token);
    }
    setLoading(false);
  }, []);

  const login = async (email: string, password: string) => {
    const res = await api.post('/api/admin/auth/login', { email, password });
    const data = res.data;
    const nextAdmin: AdminUser = data.admin;
    const nextToken: string = data.token;
    setAdmin(nextAdmin);
    setToken(nextToken);
    setAdminToken(nextToken);
    window.localStorage.setItem('plxyground_admin', JSON.stringify({ admin: nextAdmin, token: nextToken }));
  };

  const logout = () => {
    setAdmin(null);
    setToken(null);
    setAdminToken(null);
    window.localStorage.removeItem('plxyground_admin');
  };

  return (
    <AdminContext.Provider value={{ admin, token, loading, login, logout }}>
      {children}
    </AdminContext.Provider>
  );
};

export function useAdmin() {
  const ctx = useContext(AdminContext);
  if (!ctx) throw new Error('useAdmin must be used within AdminProvider');
  return ctx;
}

