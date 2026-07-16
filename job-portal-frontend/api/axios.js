import axios from 'axios';

const api = axios.create({
  baseURL: '/api', // Proxy will handle it
});

// Request interceptor to add JWT token to headers
api.interceptors.request.use(
  (config) => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle 401/403 errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && (error.response.status === 401 || error.response.status === 403)) {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('token');
        // Optionally redirect to login
      }
    }
    return Promise.reject(error);
  }
);

export const authApi = axios.create({
    baseURL: '/auth',
});

export default api;
