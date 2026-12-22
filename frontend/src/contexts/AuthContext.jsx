import { createContext, useState, useEffect } from 'react';
import API from '../api';

// eslint-disable-next-line react-refresh/only-export-components
export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(() => !!localStorage.getItem('token'));

  const login = (token, userData) => {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(userData));
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  useEffect(() => {
    let controller;
    async function refreshSession() {
      controller?.abort();
      const token = localStorage.getItem('token');
      setUser(null);
      setChecking(Boolean(token));
      if (!token) return;
      controller = new AbortController();
      const { signal } = controller;
      try {
        const { data } = await API.get('/auth/me', { signal, timeout: 8000 });
        if (!signal.aborted && token === localStorage.getItem('token')) setUser(data);
      } catch (err) {
        if (!signal.aborted && err.response?.status === 401 && token === localStorage.getItem('token')) logout();
      } finally {
        if (!signal.aborted) setChecking(false);
      }
    }
    function onStorage(event) {
      if (event.key === 'token' || event.key === null) refreshSession();
    }
    function onPageShow(event) {
      if (event.persisted) refreshSession();
    }
    refreshSession();
    window.addEventListener('storage', onStorage);
    window.addEventListener('pageshow', onPageShow);
    return () => {
      controller?.abort();
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('pageshow', onPageShow);
    };
  }, []);

  if (checking) return <div className="empty" role="status">Checking your session…</div>;
  return <AuthContext.Provider value={{ user, login, logout }}>{children}</AuthContext.Provider>;
};
