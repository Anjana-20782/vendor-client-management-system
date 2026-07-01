import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

// Mock Users Database corresponding to the role-permission matrix and schemas
const MOCK_USERS = {
  'superadmin@vcms.com': {
    id: 'usr_sa_1',
    name: 'Sarah Connor',
    email: 'superadmin@vcms.com',
    role: 'superadmin',
    createdBy: null,
    status: 'active',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150',
  },
  'admin@vcms.com': {
    id: 'usr_ad_1',
    name: 'Marcus Wright',
    email: 'admin@vcms.com',
    role: 'admin',
    createdBy: 'usr_sa_1', // Created by Super Admin
    status: 'active',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
  },
  'vendor@vcms.com': {
    id: 'usr_vn_1',
    name: 'Acme Solutions',
    email: 'vendor@vcms.com',
    role: 'vendor',
    createdBy: 'usr_ad_1', // Created by Admin
    status: 'active',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150',
  },
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Check for logged-in user on mount
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const storedToken = localStorage.getItem('vcms_token');
        const storedUser = localStorage.getItem('vcms_user');
        
        if (storedToken && storedUser) {
          // Simulate validating token with backend
          await new Promise((resolve) => setTimeout(resolve, 500));
          setUser(JSON.parse(storedUser));
        }
      } catch (error) {
        console.error('Auth initialization failed', error);
        localStorage.removeItem('vcms_token');
        localStorage.removeItem('vcms_user');
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, []);

  const login = async (email, password) => {
    setLoading(true);
    // Simulate API network delay
    await new Promise((resolve) => setTimeout(resolve, 800));

    const normalizedEmail = email.toLowerCase().trim();
    const mockUser = MOCK_USERS[normalizedEmail];

    if (mockUser && password === 'password') {
      const mockToken = `mock_jwt_token_${mockUser.role}_${Date.now()}`;
      localStorage.setItem('vcms_token', mockToken);
      localStorage.setItem('vcms_user', JSON.stringify(mockUser));
      setUser(mockUser);
      setLoading(false);
      return mockUser;
    } else {
      setLoading(false);
      throw new Error('Invalid email or password. Hint: Use password "password".');
    }
  };

  const logout = async () => {
    setLoading(true);
    // Simulate API network delay
    await new Promise((resolve) => setTimeout(resolve, 500));
    localStorage.removeItem('vcms_token');
    localStorage.removeItem('vcms_user');
    setUser(null);
    setLoading(false);
  };

  const updateProfile = async (updatedData) => {
    // Simulates profile updating
    await new Promise((resolve) => setTimeout(resolve, 500));
    setUser((prev) => {
      const newUser = { ...prev, ...updatedData };
      localStorage.setItem('vcms_user', JSON.stringify(newUser));
      return newUser;
    });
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
