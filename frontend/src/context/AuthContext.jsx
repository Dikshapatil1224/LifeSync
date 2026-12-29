import { useCallback, useEffect, useMemo, useState } from 'react';
import { useToast } from '../hooks/useToast';
import { setUnauthorizedHandler, TOKEN_STORAGE_KEY } from '../services/apiClient';
import { loginUser, registerUser } from '../services/authService';
import { getUserProfile } from '../services/userService';
import { AuthContext } from './authContextInstance';

/**
 * Manages JWT authentication lifecycle, session restoration via /api/users/profile,
 * post-registration auto-login, and automatic 401 session cleanup.
 */
export function AuthProvider({ children }) {
  const { showToast } = useToast();
  const [user, setUser] = useState(null);
  const [isBootstrapping, setIsBootstrapping] = useState(() =>
    Boolean(localStorage.getItem(TOKEN_STORAGE_KEY))
  );

  const clearSession = useCallback(() => {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    setUser(null);
  }, []);

  // Register global 401 handler for expired/invalid JWT responses
  useEffect(() => {
    setUnauthorizedHandler(() => {
      setUser((prev) => {
        if (prev) {
          showToast({
            title: 'Session Expired',
            message: 'Please sign in again to continue.',
            variant: 'warning',
          });
        }
        return null;
      });
    });

    return () => setUnauthorizedHandler(null);
  }, [showToast]);

  // Restore session on initial mount using GET /api/users/profile
  useEffect(() => {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (!token) return undefined;

    let active = true;
    getUserProfile()
      .then((profile) => {
        if (active) {
          setUser(profile);
        }
      })
      .catch(() => {
        if (active) {
          localStorage.removeItem(TOKEN_STORAGE_KEY);
          setUser(null);
        }
      })
      .finally(() => {
        if (active) {
          setIsBootstrapping(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(async ({ email, password }) => {
    const loginData = await loginUser({ email, password });
    localStorage.setItem(TOKEN_STORAGE_KEY, loginData.token);

    try {
      const profile = await getUserProfile();
      setUser(profile);
      return profile;
    } catch {
      const fallbackUser = {
        id: loginData.userId,
        fullName: loginData.fullName,
        email: loginData.email,
        role: loginData.role,
      };
      setUser(fallbackUser);
      return fallbackUser;
    }
  }, []);

  const register = useCallback(
    async ({ fullName, email, password }) => {
      await registerUser({ fullName, email, password });
      // Registration endpoint returns no JWT, so authenticate via login API right away
      return login({ email, password });
    },
    [login]
  );

  const logout = useCallback(() => {
    clearSession();
    showToast({
      title: 'Signed out',
      message: 'You have been signed out of LifeSync.',
      variant: 'info',
    });
  }, [clearSession, showToast]);

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isBootstrapping,
      login,
      register,
      logout,
    }),
    [user, isBootstrapping, login, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
