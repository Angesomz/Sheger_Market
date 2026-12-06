// src/context/AuthContext.jsx
import React, { createContext, useState, useEffect, useCallback, useRef } from 'react';
import { authService } from '../services/authService';

// Enhanced security levels
const SECURITY_LEVELS = {
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high'
};

// Session timeout configurations (in milliseconds)
const SESSION_CONFIG = {
  [SECURITY_LEVELS.LOW]: 24 * 60 * 60 * 1000, // 24 hours
  [SECURITY_LEVELS.MEDIUM]: 4 * 60 * 60 * 1000, // 4 hours
  [SECURITY_LEVELS.HIGH]: 60 * 60 * 1000 // 1 hour
};

// Create the enhanced context
const AuthContext = createContext(undefined);

// Advanced Auth Provider Component with Enhanced Security
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [intendedPath, setIntendedPath] = useState('/');
  const [securityLevel, setSecurityLevel] = useState(SECURITY_LEVELS.MEDIUM);
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [lastActivity, setLastActivity] = useState(Date.now());
  const [sessionTimeout, setSessionTimeout] = useState(SESSION_CONFIG[SECURITY_LEVELS.MEDIUM]);
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
  
  const activityTimerRef = useRef(null);
  const sessionTimerRef = useRef(null);

  // Enhanced activity tracking
  const updateActivity = useCallback(() => {
    setLastActivity(Date.now());
  }, []);

  // Setup activity listeners
  useEffect(() => {
    const activities = ['mousemove', 'keypress', 'click', 'scroll', 'touchstart'];
    
    const handleActivity = () => {
      updateActivity();
    };
    
    activities.forEach(event => {
      document.addEventListener(event, handleActivity, { passive: true });
    });
    
    return () => {
      activities.forEach(event => {
        document.removeEventListener(event, handleActivity);
      });
    };
  }, [updateActivity]);

  // Enhanced session management with auto-logout
  useEffect(() => {
    if (user) {
      const checkSession = () => {
        const timeSinceLastActivity = Date.now() - lastActivity;
        if (timeSinceLastActivity > sessionTimeout) {
          console.warn('🔐 Auto-logout due to inactivity');
          logout('inactivity_timeout');
        }
      };
      
      activityTimerRef.current = setInterval(checkSession, 30000); // Check every 30 seconds
      
      return () => {
        if (activityTimerRef.current) {
          clearInterval(activityTimerRef.current);
        }
      };
    }
  }, [user, lastActivity, sessionTimeout]);

  // Enhanced authentication status check
  useEffect(() => {
    const checkAuthStatus = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem('accessToken');
        
        console.log('🔐 Enhanced auth check - Token exists:', !!token);
        
        if (token) {
          // Validate token structure first
          try {
            const payload = JSON.parse(atob(token.split('.')[1]));
            const isExpired = payload.exp * 1000 < Date.now();
            
            if (isExpired) {
              console.log('🔐 Token expired, attempting refresh...');
              await handleTokenRefresh();
            } else {
              const userData = await authService.getProfile();
              console.log('🔐 Auth check successful - User:', userData.username);
              setUser(enhanceUserData(userData));
              setFailedAttempts(0); // Reset failed attempts on successful auth
            }
          } catch (tokenError) {
            console.error('🔐 Token validation failed:', tokenError);
            await logout('token_validation_failed');
          }
        } else {
          console.log('🔐 No valid token found');
          setUser(null);
        }
      } catch (error) {
        console.error('🔐 Enhanced auth check failed:', error);
        await handleAuthError(error);
      } finally {
        setLoading(false);
        console.log('🔐 Enhanced auth check completed');
      }
    };

    checkAuthStatus();
  }, []);

  // Enhanced user data processing
  const enhanceUserData = (userData) => {
    return {
      ...userData,
      // Add computed properties
      displayName: userData.fullName || userData.username,
      initials: (userData.fullName || userData.username)
        .split(' ')
        .map(n => n[0])
        .join('')
        .toUpperCase(),
      joinDate: userData.createdAt ? new Date(userData.createdAt) : new Date(),
      // Security metadata
      lastLogin: new Date(),
      loginCount: (userData.loginCount || 0) + 1
    };
  };

  // Enhanced error handling
  const handleAuthError = useCallback(async (error) => {
    console.error('🔐 Auth error handler:', error);
    
    const errorMessage = error.response?.data?.error || 
                        error.response?.data?.detail || 
                        error.message || 
                        'Authentication error occurred';
    
    setError(errorMessage);
    
    // Auto-logout on specific errors
    if (error.response?.status === 401) {
      console.log('🔐 Auto-logout due to 401 error');
      await logout('authentication_error');
    }
    
    // Increment failed attempts for security
    if (errorMessage.toLowerCase().includes('invalid') || 
        errorMessage.toLowerCase().includes('incorrect')) {
      setFailedAttempts(prev => {
        const newAttempts = prev + 1;
        if (newAttempts >= 5) {
          setSecurityLevel(SECURITY_LEVELS.HIGH);
        }
        return newAttempts;
      });
    }
  }, []);

  // Token refresh handler
  const handleTokenRefresh = async () => {
    try {
      const refreshToken = localStorage.getItem('refreshToken');
      if (!refreshToken) {
        throw new Error('No refresh token available');
      }
      
      const newTokens = await authService.refreshToken(refreshToken);
      localStorage.setItem('accessToken', newTokens.access);
      if (newTokens.refresh) localStorage.setItem('refreshToken', newTokens.refresh);
      
      const userData = await authService.getProfile();
      setUser(enhanceUserData(userData));
      
      console.log('🔐 Token refresh successful');
    } catch (refreshError) {
      console.error('🔐 Token refresh failed:', refreshError);
      await logout('token_refresh_failed');
    }
  };

  // Store intended path when authentication is required
  const requireAuth = useCallback((path = '/') => {
    console.log('🔐 Auth required for path:', path);
    setIntendedPath(path);
  }, []);

  // Enhanced login with security features
  const login = useCallback(async (credentials, options = {}) => {
    try {
      setLoading(true);
      setError(null);
      updateActivity();
      
      console.log('🔐 Enhanced login attempt for:', credentials.username);
      
      // Pre-login security checks
      if (failedAttempts >= 10) {
        throw new Error('Account temporarily locked. Please try again later or reset your password.');
      }
      
      const data = await authService.login(credentials);
      console.log('🔐 Enhanced login successful:', data.user.username);
      
      if (data.tokens) {
        localStorage.setItem('accessToken', data.tokens.access);
        localStorage.setItem('refreshToken', data.tokens.refresh);
        console.log('🔐 Enhanced tokens stored securely');
      }
      
      const enhancedUser = enhanceUserData(data.user);
      setUser(enhancedUser);
      setFailedAttempts(0); // Reset on successful login
      
      // Analytics logging
      if (window.gtag) {
        window.gtag('event', 'login', {
          event_category: 'authentication',
          event_label: 'success'
        });
      }
      
      return { 
        success: true, 
        data: { ...data, user: enhancedUser },
        intendedPath: options.returnUrl || intendedPath || '/',
        securityLevel
      };
    } catch (error) {
      await handleAuthError(error);
      return { 
        success: false, 
        error: error.message || 'Enhanced login failed',
        failedAttempts: failedAttempts + 1
      };
    } finally {
      setLoading(false);
    }
  }, [failedAttempts, intendedPath, securityLevel, handleAuthError, updateActivity]);

  // Enhanced registration
  const register = useCallback(async (userData) => {
    try {
      setLoading(true);
      setError(null);
      updateActivity();
      
      console.log('🔐 Enhanced registration attempt:', userData.username);
      
      const data = await authService.register(userData);
      console.log('🔐 Enhanced registration successful:', data.user.username);
      
      if (data.tokens) {
        localStorage.setItem('accessToken', data.tokens.access);
        localStorage.setItem('refreshToken', data.tokens.refresh);
      }
      
      const enhancedUser = enhanceUserData(data.user);
      setUser(enhancedUser);
      setFailedAttempts(0);
      
      // Analytics logging
      if (window.gtag) {
        window.gtag('event', 'sign_up', {
          event_category: 'authentication',
          event_label: 'success'
        });
      }
      
      return { 
        success: true, 
        data: { ...data, user: enhancedUser },
        securityLevel
      };
    } catch (error) {
      await handleAuthError(error);
      return { 
        success: false, 
        fields: error.response?.data,
        error: error.message || 'Account creation failed'
      };
    } finally {
      setLoading(false);
    }
  }, [handleAuthError, updateActivity]);

  // Enhanced logout with comprehensive cleanup
  const logout = useCallback(async (reason = 'user_initiated') => {
    try {
      console.log(`🔐 Enhanced logout initiated: ${reason}`);
      
      // Analytics logging
      if (window.gtag) {
        window.gtag('event', 'logout', {
          event_category: 'authentication',
          event_label: reason
        });
      }
      
      // Attempt server-side logout
      await authService.logout().catch(error => {
        console.warn('🔐 Server logout failed (may be offline):', error);
      });
    } catch (error) {
      console.error('🔐 Enhanced logout error:', error);
    } finally {
      // Comprehensive client-side cleanup
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      sessionStorage.removeItem('authState');
      
      setUser(null);
      setError(null);
      setIntendedPath('/');
      setFailedAttempts(0);
      
      // Clear timers
      if (activityTimerRef.current) {
        clearInterval(activityTimerRef.current);
      }
      if (sessionTimerRef.current) {
        clearInterval(sessionTimerRef.current);
      }
      
      console.log('🔐 Enhanced logout completed');
    }
  }, []);

  // Enhanced session refresh
  const refreshSession = useCallback(async () => {
    try {
      console.log('🔐 Refreshing session...');
      await handleTokenRefresh();
      return { success: true };
    } catch (error) {
      console.error('🔐 Session refresh failed:', error);
      return { success: false, error: error.message };
    }
  }, [handleTokenRefresh]);

  // User profile update
  const updateUserProfile = useCallback(async (updates) => {
    try {
      setLoading(true);
      const updatedUser = await authService.updateProfile(updates);
      setUser(prev => enhanceUserData({ ...prev, ...updatedUser }));
      return { success: true, user: updatedUser };
    } catch (error) {
      await handleAuthError(error);
      return { success: false, error: error.message };
    } finally {
      setLoading(false);
    }
  }, [handleAuthError]);

  // Security enhancement methods
  const enableTwoFactor = useCallback(async (enable = true) => {
    try {
      await authService.enableTwoFactor(enable);
      setTwoFactorEnabled(enable);
      return { success: true, twoFactorEnabled: enable };
    } catch (error) {
      await handleAuthError(error);
      return { success: false, error: error.message };
    }
  }, [handleAuthError]);

  const changePassword = useCallback(async (passwordData) => {
    try {
      await authService.changePassword(passwordData);
      setFailedAttempts(0); // Reset failed attempts on password change
      return { success: true };
    } catch (error) {
      await handleAuthError(error);
      return { success: false, error: error.message };
    }
  }, [handleAuthError]);

  const validateSession = useCallback(() => {
    const token = localStorage.getItem('accessToken');
    if (!token) return false;
    
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return payload.exp * 1000 > Date.now();
    } catch {
      return false;
    }
  }, []);

  // Utility methods
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const hasPermission = useCallback((permission) => {
    return user?.permissions?.includes(permission) || false;
  }, [user]);

  const isProfileComplete = useCallback(() => {
    return user?.email && user?.username;
  }, [user]);

  // Enhanced context value
  const value = {
    // Core state
    user,
    loading,
    error,
    intendedPath,
    isAuthenticated: !!user,
    
    // Enhanced security state
    securityLevel,
    failedAttempts,
    lastActivity,
    sessionTimeout,
    twoFactorEnabled,
    
    // Core methods
    login,
    register,
    logout,
    clearError,
    requireAuth,
    setIntendedPath,
    
    // Enhanced methods
    refreshSession,
    updateUserProfile,
    enableTwoFactor,
    changePassword,
    validateSession,
    hasPermission,
    isProfileComplete,
    
    // Security configuration
    setSecurityLevel,
    updateActivity,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

// Export the enhanced context
export { AuthContext, SECURITY_LEVELS };