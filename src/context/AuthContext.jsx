import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { auth, setUnauthorizedHandler, tokenStore } from '../lib/api';

const AuthContext = createContext(null);

/** Reads a JWT's payload (unverified — only used to keep a session while offline). */
const readClaims = (token) => {
  try {
    const part = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    return JSON.parse(atob(part));
  } catch {
    return null;
  }
};

export function AuthProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  // 'checking' while a stored token is verified on load, then 'ready'
  const [status, setStatus] = useState(tokenStore.get() ? 'checking' : 'ready');

  const logout = useCallback(() => {
    tokenStore.clear();
    setAdmin(null);
    setStatus('ready');
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(logout);
  }, [logout]);

  /* A token from a previous visit is checked with the server. Only a rejected
     token ends the session — if the server is merely unreachable, an unexpired
     token keeps the admin signed in and the pages report the connection error. */
  useEffect(() => {
    const token = tokenStore.get();
    if (!token) return;
    let cancelled = false;
    auth
      .me()
      .then((data) => !cancelled && setAdmin(data.admin))
      .catch((err) => {
        if (cancelled) return;
        const claims = readClaims(token);
        if (err.status === 0 && claims && claims.exp * 1000 > Date.now()) setAdmin({ email: claims.sub });
        else tokenStore.clear();
      })
      .finally(() => !cancelled && setStatus('ready'));
    return () => {
      cancelled = true;
    };
  }, []);

  const login = useCallback(async (email, password) => {
    const data = await auth.login(email, password);
    tokenStore.set(data.token);
    setAdmin(data.admin);
  }, []);

  const value = useMemo(() => ({ admin, status, login, logout }), [admin, status, login, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
