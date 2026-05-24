import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const applyTheme = useCallback((theme) => {
    const root = document.documentElement;
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const isDark = theme === 'dark' || (theme === 'system' && prefersDark);
    root.classList.toggle('dark', isDark);
  }, []);

  const refreshUser = useCallback(async () => {
    const { data } = await api.get('/api/auth/me');
    setUser(data.user);
    applyTheme(data.user.theme || 'system');
    return data.user;
  }, [applyTheme]);

  useEffect(() => {
    api
      .get('/api/auth/me')
      .then(({ data }) => {
        setUser(data.user);
        applyTheme(data.user.theme || 'system');
      })
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, [applyTheme]);

  const login = async (email, password) => {
    const { data } = await api.post('/api/auth/login', { email, password });
    setUser(data.user);
    applyTheme(data.user.theme || 'system');
    return data.user;
  };

  const register = async (payload) => {
    const { data } = await api.post('/api/auth/register', payload);
    setUser(data.user);
    applyTheme(data.user.theme || 'system');
    return data.user;
  };

  const logout = async () => {
    await api.post('/api/auth/logout');
    setUser(null);
  };

  const updateProfile = async (payload) => {
    const { data } = await api.patch('/api/auth/me', payload);
    setUser(data.user);
    if (payload.theme) applyTheme(payload.theme);
    return data.user;
  };

  const value = useMemo(
    () => ({ user, loading, login, register, logout, updateProfile, refreshUser }),
    [user, loading, refreshUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
