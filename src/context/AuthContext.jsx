import React, { createContext, useContext, useState, useEffect } from 'react';
import apiClient, { setAccessToken, setAccessToken as cacheToken } from '../api/apiClient';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Hydrate user session on mount
  useEffect(() => {
    const checkAuth = async () => {
      try {
        // Attempt to fetch current user profile
        // If access token is expired, the apiClient response interceptor will auto-refresh it
        const response = await apiClient.get('/auth/me');
        if (response.data?.status === 'success') {
          setUser(response.data.user);
        }
      } catch (error) {
        // Session invalid, clear any residual local variables
        setAccessToken(null);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, []);

  const login = async (email, password) => {
    setLoading(true);
    try {
      const response = await apiClient.post('/auth/login', { email, password });
      
      if (response.data?.status === 'success') {
        const { token, user: userData } = response.data;
        
        // Cache access token in memory
        cacheToken(token);
        
        // Update user state
        setUser(userData);
        setLoading(false);
        return userData;
      }
    } catch (error) {
      setLoading(false);
      const message = error.response?.data?.message || 'Authentication failed. Please verify your credentials.';
      throw new Error(message);
    }
  };

  const logout = async () => {
    setLoading(true);
    try {
      await apiClient.post('/auth/logout');
    } catch (error) {
      console.error('Logout API failure', error);
    } finally {
      // Always purge in-memory variables and state even if API call fails
      cacheToken(null);
      setUser(null);
      setLoading(false);
    }
  };

  const updateProfile = async (updatedData) => {
    try {
      const response = await apiClient.put('/users/profile', updatedData);
      if (response.data?.status === 'success') {
        const updatedUser = response.data.data;
        setUser((prev) => ({
          ...prev,
          name: updatedUser.name,
          email: updatedUser.email
        }));
      }
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to update profile details.';
      throw new Error(message);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: !!user,
        login,
        logout,
        updateProfile,
        hasRole: (roles) => user && roles.includes(user.role),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
