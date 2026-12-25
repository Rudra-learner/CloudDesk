import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import { authService } from '../services/authService';
import { TOKEN_STORAGE_KEY } from '../services/api';
import { ROLES } from '../utils/constants';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const clearSession = useCallback(() => {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    setUser(null);
  }, []);

  useEffect(() => {
    let active = true;

    async function hydrateUser() {
      const token = localStorage.getItem(TOKEN_STORAGE_KEY);
      if (!token) {
        if (active) setLoading(false);
        return;
      }

      try {
        const currentUser = await authService.getMe();
        if (active) setUser(currentUser);
      } catch {
        if (active) clearSession();
      } finally {
        if (active) setLoading(false);
      }
    }

    hydrateUser();

    const handleUnauthorized = () => {
      clearSession();
    };

    window.addEventListener('clouddesk:unauthorized', handleUnauthorized);
    return () => {
      active = false;
      window.removeEventListener('clouddesk:unauthorized', handleUnauthorized);
    };
  }, [clearSession]);

  const login = useCallback(async (credentials) => {
    const { user: loggedInUser, token } = await authService.login(credentials);
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
    setUser(loggedInUser);
    return loggedInUser;
  }, []);

  const register = useCallback(async (payload) => {
    const { user: createdUser, token } = await authService.register(payload);
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
    setUser(createdUser);
    return createdUser;
  }, []);

  const logout = useCallback(() => {
    clearSession();
  }, [clearSession]);

  const refreshUser = useCallback(async () => {
    const currentUser = await authService.getMe();
    setUser(currentUser);
    return currentUser;
  }, []);

  const updateUser = useCallback((updatedUser) => {
    setUser(updatedUser);
  }, []);

  const value = useMemo(
    () => ({
      user,
      loading,
      isAuthenticated: Boolean(user),
      isAdmin: user?.role === ROLES.ADMIN,
      login,
      register,
      logout,
      refreshUser,
      updateUser,
    }),
    [user, loading, login, register, logout, refreshUser, updateUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
