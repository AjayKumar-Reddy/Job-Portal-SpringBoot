import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
});

const attachAuthToken = (config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
};

const handleAuthError = (error) => {
  if (error.response && (error.response.status === 401 || error.response.status === 403)) {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('token');
    }
  }
  return Promise.reject(error);
};

api.interceptors.request.use(attachAuthToken, (error) => Promise.reject(error));
api.interceptors.response.use((response) => response, handleAuthError);

export const authApi = axios.create({
  baseURL: '/api/auth',
});

authApi.interceptors.request.use(attachAuthToken, (error) => Promise.reject(error));
authApi.interceptors.response.use((response) => response, handleAuthError);

export default api;
