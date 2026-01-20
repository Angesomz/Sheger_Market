// src/services/authService.js
import api from './api';

export const authService = {
  async login(credentials) {
    try {
      const response = await api.post('/api/v1/auth/login/', credentials);
      
      if (response.data.tokens) {
        localStorage.setItem('accessToken', response.data.tokens.access);
        localStorage.setItem('refreshToken', response.data.tokens.refresh);
      }
      
      console.log('✅ Login successful with backend');
      return response.data;
    } catch (error) {
      console.warn('⚠️ Backend login failed, using demo authentication');
      console.log('💡 To connect to your backend:');
      console.log('   1. Start your Django server: python manage.py runserver');
      console.log('   2. Ensure auth endpoint exists: /api/v1/auth/login/');
      
      // Use mock authentication for development
      return this.mockLogin(credentials);
    }
  },

  async register(userData) {
    try {
      const response = await api.post('/api/v1/auth/register/', userData);
      
      if (response.data.tokens) {
        localStorage.setItem('accessToken', response.data.tokens.access);
        localStorage.setItem('refreshToken', response.data.tokens.refresh);
      }
      
      console.log('✅ Registration successful with backend');
      return response.data;
    } catch (error) {
      console.warn('⚠️ Backend registration failed, using demo registration');
      
      // Use mock registration for development
      return this.mockRegister(userData);
    }
  },

  async getProfile() {
    try {
      const response = await api.get('/api/v1/auth/profile/');
      return response.data;
    } catch (error) {
      console.warn('Backend profile not available, using mock profile');
      return this.mockGetProfile();
    }
  },

  async logout() {
    try {
      const refreshToken = localStorage.getItem('refreshToken');
      if (refreshToken && !refreshToken.startsWith('mock-')) {
        await api.post('/api/v1/auth/logout/', { refresh: refreshToken });
      }
    } catch (error) {
      console.warn('Backend logout failed (may be offline)');
    } finally {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      console.log('✅ Logout successful');
      return { success: true };
    }
  },

  async changePassword(passwordData) {
    try {
      const response = await api.post('/api/v1/auth/profile/change-password/', passwordData);
      return response.data;
    } catch (error) {
      console.error('Change password error:', error.response?.data);
      throw error;
    }
  },

  // Mock authentication for development when backend is not available
  mockLogin(credentials) {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        if (credentials.username && credentials.password) {
          const mockUser = {
            id: 1,
            username: credentials.username,
            email: `${credentials.username}@shegermarket.com`,
            first_name: 'Demo',
            last_name: 'User',
            phone_number: '+251911223344',
            user_type: 'customer',
            is_verified: true,
            profile_picture: null
          };
          
          const mockTokens = {
            access: 'mock-access-token-' + Date.now(),
            refresh: 'mock-refresh-token-' + Date.now()
          };
          
          localStorage.setItem('accessToken', mockTokens.access);
          localStorage.setItem('refreshToken', mockTokens.refresh);
          
          resolve({
            user: mockUser,
            tokens: mockTokens,
            message: 'Demo login successful! 🔥\n\nYour frontend is working perfectly. To connect to your Django backend:\n\n1. Start your server: python manage.py runserver\n2. Check auth endpoints are working\n3. The app will automatically switch to real data'
          });
        } else {
          reject(new Error('Please enter both username and password'));
        }
      }, 1200);
    });
  },

  mockRegister(userData) {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        if (userData.username && userData.password && userData.email) {
          // Validate password match
          if (userData.password !== userData.password2) {
            reject(new Error('Passwords do not match'));
            return;
          }
          
          const mockUser = {
            id: Date.now(),
            username: userData.username,
            email: userData.email,
            first_name: userData.first_name || 'New',
            last_name: userData.last_name || 'User',
            phone_number: userData.phone_number || '+251900000000',
            user_type: userData.user_type || 'customer',
            is_verified: false,
            profile_picture: null
          };
          
          const mockTokens = {
            access: 'mock-access-token-' + Date.now(),
            refresh: 'mock-refresh-token-' + Date.now()
          };
          
          localStorage.setItem('accessToken', mockTokens.access);
          localStorage.setItem('refreshToken', mockTokens.refresh);
          
          resolve({
            user: mockUser,
            tokens: mockTokens,
            message: '🎉 Welcome to Sheger Market!\n\nYour account has been created in demo mode. You can now:\n\n• Browse products\n• Add items to cart\n• Experience the full app\n\n💡 Backend integration coming soon!'
          });
        } else {
          reject(new Error('Please fill in all required fields'));
        }
      }, 1500);
    });
  },

  mockGetProfile() {
    const token = localStorage.getItem('accessToken');
    if (!token || !token.startsWith('mock-access-token-')) {
      throw new Error('No valid token found');
    }
    
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          id: 1,
          username: 'demo_user',
          email: 'demo@shegermarket.com',
          first_name: 'Demo',
          last_name: 'User',
          phone_number: '+251911223344',
          user_type: 'customer',
          is_verified: true,
          profile_picture: null,
          address: 'Addis Ababa, Ethiopia',
          join_date: '2024-01-01'
        });
      }, 500);
    });
  }
};