import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { fetchMeRequest, loginRequest, signupRequest, updateBioRequest } from '../api/authApi';
import { TOKEN_STORAGE_KEY } from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_STORAGE_KEY));
  const [initializing, setInitializing] = useState(() => Boolean(localStorage.getItem(TOKEN_STORAGE_KEY)));

  // Restore user session on page reload when a token is stored locally
  useEffect(() => {
    let active = true;
    const savedToken = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (!savedToken) {
      setInitializing(false);
      return () => {
        active = false;
      };
    }

    fetchMeRequest()
      .then((data) => {
        if (active && data?.user) {
          setUser(data.user);
        }
      })
      .catch(() => {
        if (active) {
          localStorage.removeItem(TOKEN_STORAGE_KEY);
          setToken(null);
          setUser(null);
        }
      })
      .finally(() => {
        if (active) setInitializing(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const persistSession = useCallback((nextToken, nextUser) => {
    localStorage.setItem(TOKEN_STORAGE_KEY, nextToken);
    setToken(nextToken);
    setUser(nextUser);
  }, []);

  const signup = useCallback(
    async ({ username, email, password }) => {
      const data = await signupRequest({ username, email, password });
      persistSession(data.token, data.user);
      return data;
    },
    [persistSession]
  );

  const login = useCallback(
    async ({ email, password }) => {
      const data = await loginRequest({ email, password });
      persistSession(data.token, data.user);
      return data;
    },
    [persistSession]
  );

  const updateBio = useCallback(async (bio) => {
    const data = await updateBioRequest(bio);
    if (data?.user) {
      setUser(data.user);
    }
    return data;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    setToken(null);
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({
      user,
      token,
      isAuthenticated: Boolean(user && token),
      initializing,
      signup,
      login,
      logout,
      updateBio,
    }),
    [user, token, initializing, signup, login, logout, updateBio]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return ctx;
}
