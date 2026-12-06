import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiRequest, getStoredToken, setStoredToken } from '../services/api';
import { User } from '../types';

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  favoriteIds: number[];
  login: (email: string, password: string) => Promise<User>;
  register: (payload: {
    name: string;
    email: string;
    password: string;
    phone?: string;
    address?: string;
  }) => Promise<User>;
  logout: () => void;
  updateProfile: (payload: {
    name: string;
    phone?: string;
    address?: string;
    password?: string;
  }) => Promise<User>;
  toggleFavorite: (productId: number) => Promise<boolean>;
  isFavorite: (productId: number) => boolean;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [favoriteIds, setFavoriteIds] = useState<number[]>([]);
  const [loading, setLoading] = useState<boolean>(() => Boolean(getStoredToken()));

  const loadFavorites = useCallback(async () => {
    try {
      const data = await apiRequest<{ favoriteIds: number[] }>('/favorites');
      setFavoriteIds(data.favoriteIds);
    } catch {
      setFavoriteIds([]);
    }
  }, []);

  useEffect(() => {
    const token = getStoredToken();
    if (!token) {
      setLoading(false);
      return;
    }

    apiRequest<{ user: User }>('/auth/me')
      .then((res) => {
        setUser(res.user);
        return loadFavorites();
      })
      .catch(() => {
        setStoredToken(null);
        setUser(null);
        setFavoriteIds([]);
      })
      .finally(() => setLoading(false));
  }, [loadFavorites]);

  const login = useCallback(
    async (email: string, password: string) => {
      const res = await apiRequest<{ token: string; user: User }>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      setStoredToken(res.token);
      setUser(res.user);
      await loadFavorites();
      return res.user;
    },
    [loadFavorites]
  );

  const register = useCallback(
    async (payload: {
      name: string;
      email: string;
      password: string;
      phone?: string;
      address?: string;
    }) => {
      const res = await apiRequest<{ token: string; user: User }>('/auth/register', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      setStoredToken(res.token);
      setUser(res.user);
      setFavoriteIds([]);
      return res.user;
    },
    []
  );

  const logout = useCallback(() => {
    setStoredToken(null);
    setUser(null);
    setFavoriteIds([]);
  }, []);

  const updateProfile = useCallback(
    async (payload: { name: string; phone?: string; address?: string; password?: string }) => {
      const res = await apiRequest<{ user: User }>('/auth/profile', {
        method: 'PUT',
        body: JSON.stringify(payload),
      });
      setUser(res.user);
      return res.user;
    },
    []
  );

  const toggleFavorite = useCallback(async (productId: number) => {
    const res = await apiRequest<{ favorited: boolean; productId: number }>(
      `/favorites/${productId}`,
      { method: 'POST' }
    );
    setFavoriteIds((prev) =>
      res.favorited ? [...new Set([...prev, productId])] : prev.filter((id) => id !== productId)
    );
    return res.favorited;
  }, []);

  const isFavorite = useCallback(
    (productId: number) => favoriteIds.includes(productId),
    [favoriteIds]
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        favoriteIds,
        login,
        register,
        logout,
        updateProfile,
        toggleFavorite,
        isFavorite,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
