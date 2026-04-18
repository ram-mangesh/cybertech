import React, { createContext, useContext, useEffect, useState } from 'react';
import axios from 'axios';

const AuthContext = createContext();

const API_BASE_URL = 'http://localhost:8086';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('token'));
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Initialize API instance
  const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
      'Content-Type': 'application/json',
    },
  });

  // Add token to requests
  api.interceptors.request.use((config) => {
      const token = localStorage.getItem("token")
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  });

  // Handle responses
  api.interceptors.response.use(
    (response) => response,
    (error) => {
      if (error.response?.status === 401) {
        // Token expired or invalid
        logout();
      }
      return Promise.reject(error);
    }
  );

  // Load user from JWT on mount
  useEffect(() => {
    if (token) {
      fetchCurrentUser();
    } else {
      setLoading(false);
    }
  }, []);

  const fetchCurrentUser = async () => {
    try {
      setLoading(true);
      const response = await api.get('/api/users/profile');
      const userData = response.data;
      
      // Fetch saved posts separately to avoid JsonIgnore limitations
      try {
        const savedResponse = await api.get(`/api/users/${userData.id}/saved-posts`);
        userData.savedPost = savedResponse.data || [];
      } catch (e) {
        userData.savedPost = [];
      }
      
      setUser(userData);
      setError(null);
    } catch (err) {
      console.error('Failed to fetch user:', err);
      setError(err.response?.data?.message || 'Failed to load user');
      logout();
    } finally {
      setLoading(false);
    }
  };

  const register = async (firstName, lastName, email, password, gender) => {
    try {
      setLoading(true);
      const response = await api.post('/auth/signup', {
        firstName,
        lastName,
        email,
        password,
        gender,
      });
      setToken(response.data.tokenS);
      localStorage.setItem('token', response.data.tokenS);
      await fetchCurrentUser();
      return response.data;
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    try {
      setLoading(true);
      const response = await api.post('/auth/login', { email, password });
      setToken(response.data.tokenS);
      localStorage.setItem('token', response.data.tokenS);
      await fetchCurrentUser();
      return response.data;
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      await api.get('/api/users/logout');
    } catch (e) {
      console.error("Logout notification failed", e);
    }
    setUser(null);
    setToken(null);
    localStorage.removeItem('token');
    setError(null);
  };

  const updateProfile = async (updates) => {
    try {
      const response = await api.put(`/api/users/${user.id}`, updates);
      setUser(response.data);
      return response.data;
    } catch (err) {
      setError(err.response?.data?.message || 'Update failed');
      throw err;
    }
  };

  const followUser = async (targetUserId) => {
    try {
      const response = await api.post(`/api/users/${user.id}/follow/${targetUserId}`);
      setUser(response.data);
      return response.data;
    } catch (err) {
      console.error('Follow failed:', err);
      throw err;
    }
  };

  const unfollowUser = async (targetUserId) => {
    try {
      const response = await api.delete(`/api/users/${user.id}/follow/${targetUserId}`);
      setUser(response.data);
      return response.data;
    } catch (err) {
      console.error('Unfollow failed:', err);
      throw err;
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        setUser,
        token,
        loading,
        error,
        register,
        login,
        logout,
        updateProfile,
        followUser,
        unfollowUser,
        api,
        isAuthenticated: !!token && !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
