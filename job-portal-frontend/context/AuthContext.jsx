'use client';

import { createContext, useState, useEffect, useContext } from 'react';
import { authApi } from '@/api/axios';
import toast from 'react-hot-toast';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkUser = async () => {
      const token = localStorage.getItem('token');
      if (token) {
        try {
          const response = await authApi.get('/me', {
            headers: { Authorization: `Bearer ${token}` }
          });
          setUser(response.data);
        } catch (error) {
          console.error("Failed to fetch user", error);
          localStorage.removeItem('token');
          setUser(null);
        }
      }
      setLoading(false);
    };

    checkUser();
  }, []);

  const login = async (credentials) => {
    try {
      const response = await authApi.post('/login', credentials);
      const token = response.data; 
      
      localStorage.setItem('token', token);
      
      const userResponse = await authApi.get('/me', {
          headers: { Authorization: `Bearer ${token}` }
      });
      setUser(userResponse.data);
      return userResponse.data;
    } catch (error) {
        console.error("Login error", error);
        throw error;
    }
  };

  const register = async (userData) => {
      try {
          await authApi.post('/register', userData);
          return true;
      } catch (error) {
          console.error("Registration error", error);
          throw error;
      }
  }

  const logout = async () => {
    try {
      const token = localStorage.getItem('token');
      if (token) {
        await authApi.post('/logout', {}, {
          headers: { Authorization: `Bearer ${token}` }
        });
      }
    } catch (error) {
      console.error("Logout backend request failed", error);
    } finally {
      localStorage.removeItem('token');
      setUser(null);
      toast.success('Logged out');
    }
  };

  return (
    <AuthContext.Provider value={{ user, setUser, login, logout, register, loading }}>
      {children}
    </AuthContext.Provider>
  );
};
