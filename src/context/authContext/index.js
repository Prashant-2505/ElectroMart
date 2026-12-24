'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import axios from 'axios';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [auth, setAuthState] = useState({
    user: null,
    token: '',
    loading: true,
  });

  const setAuth = useCallback((nextValue) => {
    if (!nextValue) {
      setAuthState({ user: null, token: '', loading: false });
      try {
        localStorage.removeItem('auth');
      } catch {}
      return;
    }
    setAuthState((prev) => {
      const updated = {
        user: nextValue.user ?? null,
        token: nextValue.token ?? prev.token ?? '',
        loading: false,
      };
      try {
        if (updated.user) {
          localStorage.setItem('auth', JSON.stringify({ user: updated.user }));
        } else {
          localStorage.removeItem('auth');
        }
      } catch {}
      return updated;
    });
  }, []);

  useEffect(() => {
    let active = true;
    const hydrate = async () => {
      try {
        const { data } = await axios.get('/api/auth/token');
        if (!active) return;
        if (data?.success && data?.user) {
          setAuthState({ user: data.user, token: '', loading: false });
          localStorage.setItem('auth', JSON.stringify({ user: data.user }));
        } else {
          localStorage.removeItem('auth');
          setAuthState({ user: null, token: '', loading: false });
        }
      } catch {
        if (!active) return;
        setAuthState({ user: null, token: '', loading: false });
      }
    };
    hydrate();
    return () => {
      active = false;
    };
  }, []);

  return (
    <AuthContext.Provider value={[auth, setAuth]}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
