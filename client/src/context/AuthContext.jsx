import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('cbt_token') || null);
  const [loading, setLoading] = useState(true);

  // Initialize auth from token
  useEffect(() => {
    const initAuth = async () => {
      const savedToken = localStorage.getItem('cbt_token');
      if (savedToken) {
        try {
          const res = await api.getMe();
          setUser(res.user);
        } catch (err) {
          console.warn('Session expired or invalid token:', err.message);
          localStorage.removeItem('cbt_token');
          setToken(null);
          setUser(null);
        }
      }
      setLoading(false);
    };

    initAuth();
  }, []);

  // Standard login
  const login = async (email, password) => {
    const res = await api.login({ email, password });
    localStorage.setItem('cbt_token', res.token);
    setToken(res.token);
    setUser(res.user);
    return res.user;
  };

  // Student register
  const register = async (userData) => {
    const res = await api.register(userData);
    localStorage.setItem('cbt_token', res.token);
    setToken(res.token);
    setUser(res.user);
    return res.user;
  };

  // One-click quick login for testing & project presentation
  const quickLogin = async (role) => {
    const credentials = {
      admin: { email: 'admin@college.edu', password: 'admin123' },
      driver: { email: 'driver1@college.edu', password: 'driver123' },
      student: { email: 'student@college.edu', password: 'student123' }
    };

    const target = credentials[role];
    if (!target) return;
    return await login(target.email, target.password);
  };

  // Logout
  const logout = () => {
    localStorage.removeItem('cbt_token');
    setToken(null);
    setUser(null);
  };

  // Update profile
  const updateUserProfile = async (data) => {
    const res = await api.updateProfile(data);
    setUser(prev => ({ ...prev, ...res.user }));
    return res.user;
  };

  const value = {
    user,
    token,
    role: user?.role || null,
    isAuthenticated: !!user,
    loading,
    login,
    register,
    quickLogin,
    logout,
    updateUserProfile
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
