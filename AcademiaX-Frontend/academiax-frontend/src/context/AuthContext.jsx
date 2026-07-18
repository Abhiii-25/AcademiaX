import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import { authApi } from '../api/authApi';
import { tokenStorage } from '../utils/tokenStorage';
import { extractErrorMessage } from '../api/axiosInstance';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => tokenStorage.getUser());
  const [isBootstrapping, setIsBootstrapping] = useState(true);

  // On app load, if a token exists, validate it against the backend
  // (GET /api/auth/me) so a stale/expired token doesn't leave the
  // UI in a false "logged in" state after a refresh.
  useEffect(() => {
    const token = tokenStorage.getToken();

    if (!token) {
      setIsBootstrapping(false);
      return;
    }

    authApi
      .getCurrentUser()
      .then((res) => {
        const current = res.data.data;
        const merged = { ...tokenStorage.getUser(), ...current };
        tokenStorage.setUser(merged);
        setUser(merged);
      })
      .catch(() => {
        tokenStorage.clearAll();
        setUser(null);
      })
      .finally(() => setIsBootstrapping(false));
  }, []);

  const login = useCallback(async (email, password) => {
    try {
      const res = await authApi.login({ email, password });
      const data = res.data.data;

      const loggedInUser = {
        id: data.userId,
        name: data.name,
        email: data.email,
        role: data.role,
      };

      tokenStorage.setToken(data.token);
      tokenStorage.setUser(loggedInUser);
      setUser(loggedInUser);

      return { success: true, user: loggedInUser };
    } catch (error) {
      return { success: false, message: extractErrorMessage(error, 'Invalid email or password') };
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } catch {
      // Stateless JWT - ignore network errors on logout, clear client state regardless
    } finally {
      tokenStorage.clearAll();
      setUser(null);
    }
  }, []);

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: !!user,
      isBootstrapping,
      login,
      logout,
    }),
    [user, isBootstrapping, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
