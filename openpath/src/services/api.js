import axios from 'axios';

/**
 * Configurable Axios client prepared for Spring Boot REST API integration.
 * Set VITE_API_BASE_URL in .env to point to your Spring Boot server (e.g. http://localhost:8080/api).
 */
export const API_BASE_URL =
  import.meta.env?.VITE_API_BASE_URL || 'http://localhost:8080/api';

/**
 * Toggle to false when connecting to a live Spring Boot + MySQL backend.
 */
export const USE_MOCK_API = true;

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 12000,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('openpath_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('openpath_token');
      localStorage.removeItem('openpath_user');
    }
    return Promise.reject(error);
  }
);

export default api;
