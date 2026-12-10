import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import api from '../api/client';
import { useTheme } from './ThemeContext';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('devconnect_token'));
  const [loading, setLoading] = useState(true);
  const { setTheme } = useTheme();

  const refreshMe = useCallback(async () => {
    const stored = localStorage.getItem('devconnect_token');
    if (!stored) {
      setUser(null);
      setLoading(false);
      return;
    }
    try {
      const { data } = await api.get('/auth/me');
      setUser(data.user);
      if (data.user?.preferences?.theme) {
        setTheme(data.user.preferences.theme);
      }
    } catch {
      localStorage.removeItem('devconnect_token');
      setToken(null);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, [setTheme]);

  useEffect(() => {
    refreshMe();
  }, [refreshMe]);

  const login = async (emailOrUsername, password) => {
    const { data } = await api.post('/auth/login', { emailOrUsername, password });
    localStorage.setItem('devconnect_token', data.token);
    setToken(data.token);
    setUser(data.user);
    if (data.user?.preferences?.theme) {
      setTheme(data.user.preferences.theme);
    }
    return data.user;
  };

  const register = async (payload) => {
    const { data } = await api.post('/auth/register', payload);
    localStorage.setItem('devconnect_token', data.token);
    setToken(data.token);
    setUser(data.user);
    return data.user;
  };

  const logout = () => {
    localStorage.removeItem('devconnect_token');
    setToken(null);
    setUser(null);
  };

  const updateUserState = (updatedUser) => {
    setUser(updatedUser);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        register,
        logout,
        refreshMe,
        updateUserState,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
