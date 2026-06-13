import React, { createContext, useContext, useState, useEffect } from 'react';
import { userAPI } from '../utils/api';
import { getUserData, saveAuth, clearAuth, getCurrentUserId } from '../utils/auth';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Load user data on mount
  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    try {
      const savedUserData = getUserData();
      if (savedUserData) {
        const userId = savedUserData._id || savedUserData.id;
        if (userId) {
          // Fetch fresh user data from backend
          try {
            const response = await userAPI.getUser(userId);
            if (response.success && response.user) {
              setUser(response.user);
              setIsAuthenticated(true);
              // Update saved data
              saveAuth('mock-token', response.user);
            }
          } catch (error) {
            console.warn('Failed to fetch user from backend, using saved data:', error);
            // Fallback to saved data
            setUser(savedUserData);
            setIsAuthenticated(true);
          }
        } else {
          setUser(savedUserData);
          setIsAuthenticated(true);
        }
      }
    } catch (error) {
      console.error('Error loading user data:', error);
    } finally {
      setLoading(false);
    }
  };

  const login = async (userData) => {
    try {
      // Fetch full user profile after login
      const userId = userData._id || userData.id;
      if (userId) {
        const response = await userAPI.getUser(userId);
        if (response.success && response.user) {
          setUser(response.user);
          setIsAuthenticated(true);
          saveAuth('mock-token', response.user);
          return response.user;
        }
      }
      // Fallback to provided user data
      setUser(userData);
      setIsAuthenticated(true);
      saveAuth('mock-token', userData);
      return userData;
    } catch (error) {
      console.error('Error during login:', error);
      // Still set user if we have the data
      setUser(userData);
      setIsAuthenticated(true);
      saveAuth('mock-token', userData);
      return userData;
    }
  };

  const logout = () => {
    setUser(null);
    setIsAuthenticated(false);
    clearAuth();
  };

  const updateUser = async (userId, userData) => {
    try {
      const response = await userAPI.updateUser(userId, userData);
      if (response.success && response.user) {
        setUser(response.user);
        saveAuth('mock-token', response.user);
        return response.user;
      }
    } catch (error) {
      console.error('Error updating user:', error);
      throw error;
    }
  };

  const refreshUser = async () => {
    const userId = getCurrentUserId();
    if (userId) {
      try {
        const response = await userAPI.getUser(userId);
        if (response.success && response.user) {
          setUser(response.user);
          saveAuth('mock-token', response.user);
        }
      } catch (error) {
        console.error('Error refreshing user:', error);
      }
    }
  };

  const value = {
    user,
    loading,
    isAuthenticated,
    login,
    logout,
    updateUser,
    refreshUser,
    loadUserData,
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

