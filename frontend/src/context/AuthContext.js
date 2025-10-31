import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../utils/api';
import toast from 'react-hot-toast';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Initialize auth state from localStorage
  useEffect(() => {
    const initializeAuth = async () => {
      const token = localStorage.getItem('accessToken');
      const savedUser = localStorage.getItem('user');

      if (token && savedUser) {
        try {
          setUser(JSON.parse(savedUser));
          setIsAuthenticated(true);

          // Verify token is still valid by making a request
          await api.get('/auth/me');
        } catch (error) {
          // Token is invalid, clear storage
          logout();
        }
      }

      setLoading(false);
    };

    initializeAuth();
  }, []);

  // Login function
  const login = async (email, password, rememberMe = false) => {
    try {
      setLoading(true);

      const response = await api.post('/auth/login', {
        email,
        password,
      });

      const { user: userData, accessToken } = response.data.data;

      // Store tokens
      localStorage.setItem('accessToken', accessToken);
      if (rememberMe) {
        localStorage.setItem('refreshToken', response.data.data.refreshToken);
      }
      localStorage.setItem('user', JSON.stringify(userData));

      setUser(userData);
      setIsAuthenticated(true);

      toast.success('Login successful!');
      return { success: true };
    } catch (error) {
      // Get error data from response
      const errorData = error.response?.data?.error;
      
      // Debug log to see error structure
      console.log('Login error caught:', {
        status: error.response?.status,
        errorCode: errorData?.code,
        message: errorData?.message,
        email: errorData?.email
      });
      
      // Check if it's an unverified email error (403 with UNVERIFIED_EMAIL code)
      if (error.response?.status === 403 && errorData?.code === 'UNVERIFIED_EMAIL') {
        console.log('Unverified email detected, returning special error');
        // Return special error code so frontend can handle differently
        return { 
          success: false, 
          error: {
            code: 'UNVERIFIED_EMAIL',
            message: errorData.message,
            email: errorData.email
          }
        };
      }
      
      // Show generic error message for other errors
      toast.error(errorData?.message || 'Login failed');
      return { success: false, error: errorData?.message };
    } finally {
      setLoading(false);
    }
  };

  // Register function
  const register = async (userData) => {
    try {
      setLoading(true);

      const response = await api.post('/auth/register', userData);
      const { user: newUser, accessToken } = response.data.data;

      // Store tokens
      localStorage.setItem('accessToken', accessToken);
      localStorage.setItem('refreshToken', response.data.data.refreshToken);
      localStorage.setItem('user', JSON.stringify(newUser));

      setUser(newUser);
      setIsAuthenticated(true);

      toast.success('Registration successful! Please verify your email.');
      return { success: true };
    } catch (error) {
      toast.error(error.response?.data?.error?.message || 'Registration failed');
      return { success: false, error: error.response?.data?.error?.message };
    } finally {
      setLoading(false);
    }
  };

  // Logout function
  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } catch (error) {
      // Ignore logout errors
    } finally {
      // Clear local storage
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('user');

      setUser(null);
      setIsAuthenticated(false);

      toast.success('Logged out successfully');
    }
  };

  // Refresh token function
  const refreshToken = async () => {
    try {
      const response = await api.post('/auth/refresh');
      const { accessToken } = response.data.data;

      localStorage.setItem('accessToken', accessToken);
      return { success: true };
    } catch (error) {
      logout(); // If refresh fails, logout user
      return { success: false };
    }
  };

  // Update profile function
  const updateProfile = async (profileData) => {
    try {
      setLoading(true);

      const response = await api.put('/auth/me', profileData);
      const updatedUser = response.data.data.user;

      // Update local storage and state
      localStorage.setItem('user', JSON.stringify(updatedUser));
      setUser(updatedUser);

      toast.success('Profile updated successfully');
      return { success: true };
    } catch (error) {
      toast.error(error.response?.data?.error?.message || 'Profile update failed');
      return { success: false, error: error.response?.data?.error?.message };
    } finally {
      setLoading(false);
    }
  };

  // Role-based permission checks
  const isPatient = user?.role === 'patient';
  const isDoctor = user?.role === 'doctor';
  const isAdmin = user?.role === 'admin';

  const value = {
    user,
    loading,
    isAuthenticated,
    login,
    register,
    logout,
    refreshToken,
    updateProfile,
    isPatient,
    isDoctor,
    isAdmin,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};