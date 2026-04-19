import React, { createContext, useContext, useEffect, useState, useRef } from 'react';
import axiosInstance from './axios';
import axios from 'axios';

const AuthContext = createContext();
const API_BASE = 'http://localhost:8086';

export function AuthProvider({ children }) {
  const [user, setUser]     = useState(null);
  const [token, setToken]   = useState(null); // Memory only — never persisted
  const [loading, setLoading] = useState(true);

  const isRefreshing        = useRef(false);
  const failedQueue         = useRef([]);

  const processQueue = (error, newToken = null) => {
    failedQueue.current.forEach(p => error ? p.reject(error) : p.resolve(newToken));
    failedQueue.current = [];
  };

  // Attach access token to every outgoing request
  axiosInstance.interceptors.request.use(config => {
    const stored = token;
    if (stored) config.headers['Authorization'] = `Bearer ${stored}`;
    return config;
  });

  // 401 interceptor — silent refresh with queue support
  axiosInstance.interceptors.response.use(
    res => res,
    async err => {
      const orig = err.config;
      if (err.response?.status !== 401 || orig._retry || orig.url === '/auth/refresh') {
        return Promise.reject(err);
      }

      if (isRefreshing.current) {
        return new Promise((resolve, reject) => {
          failedQueue.current.push({ resolve, reject });
        }).then(t => {
          orig.headers['Authorization'] = `Bearer ${t}`;
          return axiosInstance(orig);
        });
      }

      orig._retry       = true;
      isRefreshing.current = true;

      return new Promise((resolve, reject) => {
        axios.post(`${API_BASE}/auth/refresh`, {}, { withCredentials: true })
          .then(({ data }) => {
            const newToken = data.tokenS || data.token;
            setToken(newToken);
            axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;
            orig.headers['Authorization'] = `Bearer ${newToken}`;
            processQueue(null, newToken);
            resolve(axiosInstance(orig));
          })
          .catch(e => {
            processQueue(e, null);
            hardLogout();
            reject(e);
          })
          .finally(() => { isRefreshing.current = false; });
      });
    }
  );

  // Restore session on app boot using HttpOnly refresh cookie
  useEffect(() => {
    axios.post(`${API_BASE}/auth/refresh`, {}, { withCredentials: true })
      .then(({ data }) => setToken(data.tokenS || data.token))
      .catch(() => setLoading(false));
  }, []);

  // Fetch profile once access token is set
  useEffect(() => {
    if (!token) return;
    axiosInstance.get('/api/users/profile')
      .then(res => setUser(res.data))
      .catch(() => hardLogout())
      .finally(() => setLoading(false));
  }, [token]);

  const login = async (email, password) => {
    const { data } = await axiosInstance.post('/auth/login', { email, password });
    setToken(data.tokenS || data.token);
    return data;
  };

  const logout = async () => {
    try { await axiosInstance.post('/auth/logout'); } catch (_) {}
    hardLogout();
  };

  const logoutAll = async () => {
    try { await axiosInstance.post('/auth/logout/all'); } catch (_) {}
    hardLogout();
  };

  const hardLogout = () => {
    setUser(null);
    setToken(null);
  };

  const updateProfile = async (updates) => {
    const { data } = await axiosInstance.put('/api/users/profile', updates);
    setUser(data);
    return data;
  };

  const followUser = async (targetId) => {
    const { data } = await axiosInstance.post(`/api/users/follow/${targetId}`);
    setUser(data);
    return data;
  };

  const unfollowUser = async (targetId) => {
    const { data } = await axiosInstance.delete(`/api/users/follow/${targetId}`);
    setUser(data);
    return data;
  };

  return (
    <AuthContext.Provider value={{
      user, setUser, token, loading,
      login, logout, logoutAll,
      updateProfile, followUser, unfollowUser,
      api: axiosInstance,
      isAuthenticated: !!token && !!user,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
