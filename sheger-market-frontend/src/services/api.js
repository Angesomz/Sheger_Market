// src/services/api.js
import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 8000, // Reduced timeout for faster fallback to mock data
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('accessToken');
    
    // Only add Authorization header for real tokens (not mock tokens)
    if (token && !token.startsWith('mock-')) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    // Add timestamp to avoid caching issues
    if (config.method === 'get') {
      config.params = {
        ...config.params,
        _t: Date.now()
      };
    }
    
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => {
    return response;
  },
  async (error) => {
    const originalRequest = error.config;
    
    // Don't try to refresh token if it's a mock token
    const token = localStorage.getItem('accessToken');
    if (token && token.startsWith('mock-')) {
      return Promise.reject(error);
    }

    // Handle 401 Unauthorized errors (token refresh)
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      
      const refreshToken = localStorage.getItem('refreshToken');
      if (refreshToken && !refreshToken.startsWith('mock-')) {
        try {
          const refreshResponse = await axios.post(
            `${API_BASE_URL}/api/v1/token/refresh/`,
            { refresh: refreshToken },
            { timeout: 5000 }
          );
          
          const newAccessToken = refreshResponse.data.access;
          localStorage.setItem('accessToken', newAccessToken);
          
          originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
          return api(originalRequest);
        } catch (refreshError) {
          console.error('Token refresh failed:', refreshError.message);
          localStorage.removeItem('accessToken');
          localStorage.removeItem('refreshToken');
          window.location.href = '/login';
          return Promise.reject(refreshError);
        }
      }
    }
    
    // Enhanced error information for better debugging
    if (error.code === 'NETWORK_ERROR' || error.message === 'Network Error') {
      error.isOffline = true;
      error.message = 'Unable to connect to server. Using demo mode.';
      error.userMessage = '🔌 Connection Issue\n\nThe app is running in demo mode. Your frontend is working perfectly!\n\nTo connect to your backend:\n1. Start Django: python manage.py runserver\n2. Check if http://localhost:8000 is accessible';
    }
    
    if (error.response?.status >= 500) {
      error.isServerError = true;
      error.message = 'Server error. Using demo mode.';
    }
    
    if (error.response?.status === 404) {
      error.isNotFound = true;
      error.message = 'Endpoint not found. Using demo mode.';
      error.userMessage = '📡 Backend Endpoint Missing\n\nThe backend endpoint is not available yet. Using demo data.\n\nEnsure your Django URLs include:\n• /api/v1/auth/login/\n• /api/v1/products/products/';
    }
    
    return Promise.reject(error);
  }
);

// Add a method to check backend connectivity
api.checkBackend = async () => {
  try {
    const response = await api.get('/health/', { timeout: 5000 });
    return { 
      connected: true, 
      data: response.data,
      message: '✅ Backend connected successfully!' 
    };
  } catch (error) {
    return { 
      connected: false, 
      error: error.message,
      message: '🔌 Backend not available - Using demo mode' 
    };
  }
};

export default api;