'use client';
import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { auth as authApi, setToken, clearToken, isLoggedIn } from '@/lib/api';

interface AuthUser {
  id: string;
  name: string;
  phone: string;
  bloodGroup: string;
  city: string;
  readinessScore?: number;
  isAdmin?: boolean;
}

interface AuthContextType {
  user: AuthUser | null;
  loading: boolean;
  login: (phone: string, password: string) => Promise<void>;
  register: (data: { name: string; phone: string; password: string; bloodGroup?: string }) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isLoggedIn()) {
      authApi.me()
        .then(res => setUser(res.user))
        .catch(() => clearToken())
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (phone: string, password: string) => {
    const res = await authApi.login({ phone, password });
    setToken(res.token);
    setUser(res.user);
  };

  const register = async (data: { name: string; phone: string; password: string; bloodGroup?: string }) => {
    const res = await authApi.register(data);
    setToken(res.token);
    setUser(res.user);
  };

  const logout = () => {
    clearToken();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
