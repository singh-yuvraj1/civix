import React, { createContext, useState, useEffect, useCallback } from 'react';
import { authService } from '../services/authService';

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Check current session from HTTP-only cookie on mount
  const checkAuth = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await authService.getCurrentUser();
      if (res && res.data) {
        setUser(res.data);
        return res.data;
      } else {
        setUser(null);
        return null;
      }
    } catch (err) {
      // 401 or no active session is normal for logged-out visitors
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  // Citizen registration
  const register = async (userData) => {
    try {
      setError(null);
      const res = await authService.register(userData);
      if (res.data?.user) {
        setUser(res.data.user);
      }
      return res;
    } catch (err) {
      setError(err.message || 'Registration failed');
      throw err;
    }
  };

  // Login
  const login = async (credentials) => {
    try {
      setError(null);
      const res = await authService.login(credentials);
      if (res.data?.user) {
        setUser(res.data.user);
      }
      return res;
    } catch (err) {
      setError(err.message || 'Login failed');
      throw err;
    }
  };

  // Logout
  const logout = async () => {
    try {
      await authService.logout();
    } catch (err) {
      console.warn('Logout API warning:', err.message);
    } finally {
      setUser(null);
    }
  };

  // Set authenticated user directly (used after OAuth code exchange)
  const setAuthUser = useCallback((userData) => {
    setUser(userData || null);
  }, []);

  // Update profile user data in memory
  const updateUserData = (updatedData) => {
    setUser((prev) => (prev ? { ...prev, ...updatedData } : null));
  };

  const value = {
    user,
    loading,
    error,
    isAuthenticated: !!user,
    role: user?.role || null,
    register,
    login,
    logout,
    checkAuth,
    setAuthUser,
    updateUserData
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
