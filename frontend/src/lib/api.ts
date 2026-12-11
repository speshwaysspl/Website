import axios from 'axios';

// On the live site, call the API on our own domain (speshway.com/api proxies to the backend).
// A separate backend domain gets blocked by some networks, ad blockers and antivirus filters.
const ON_LIVE_SITE = typeof window !== 'undefined' && /(^|\.)speshway\.com$/i.test(window.location.hostname);
const RAW_BASE_URL = ON_LIVE_SITE
  ? `${window.location.origin}/api`
  : import.meta.env.VITE_API_URL || 'http://localhost:5001';
const API_BASE_URL = RAW_BASE_URL.endsWith('/api')
  ? RAW_BASE_URL
  : `${RAW_BASE_URL.replace(/\/+$/, '')}/api`;

// Create axios instance with default config
const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000, // 10 second timeout
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      // Add auth header for:
      // 1. Admin routes
      // 2. Auth routes
      // 3. POST/PUT/DELETE/PATCH requests (write operations)
      // 4. GET requests with ?all=true (admin queries)
      // 5. Submissions routes (admin only)
      const method = (config.method || '').toLowerCase();
      const isAdminRoute = config.url?.includes('/admin') || config.url?.includes('/auth');
      const isSubmissionsRoute = config.url?.includes('/submissions') || config.url?.includes('/submission/');
      const isWriteOperation = method === 'post' || method === 'put' || method === 'delete' || method === 'patch';
      const isAdminQuery = config.url?.includes('?all=true');
      const requiresAuth = config.headers?.['X-Require-Auth'];
      
      if (isAdminRoute || isSubmissionsRoute || isWriteOperation || isAdminQuery || requiresAuth) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Log error for debugging with more context
    if (error.code === 'ECONNABORTED') {
      console.warn('Request timeout - The server is taking too long to respond.');
    } else if (error.message === 'Network Error') {
      console.warn('Network Error - Please check your internet connection or if the backend server is reachable.');
    } else if (error.response?.status >= 500) {
      console.error('Server Error - The backend is experiencing issues.');
    }
    
    if (error.response?.status === 401) {
      // Unauthorized - clear token and redirect to login
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      if (window.location.pathname.startsWith('/admin')) {
        window.location.href = '/admin/login';
      }
    }
    return Promise.reject(error);
  }
);

// Export base URL for file access
export const getBaseUrl = () => {
  return API_BASE_URL.replace(/\/api\/?$/, '');
};

export default api;

