// src/hooks/useAuth.js
import { useContext, useCallback, useMemo } from 'react';
import { AuthContext } from '../context/AuthContext';

/**
 * Advanced authentication hook with enhanced security features
 * and comprehensive state management
 */
const useAuth = () => {
  const context = useContext(AuthContext);
  
  if (context === undefined) {
    throw new Error('🔐 useAuth must be used within an AuthProvider');
  }

  // Memoized authentication state for performance
  const authState = useMemo(() => ({
    // Core authentication state
    user: context.user,
    loading: context.loading,
    error: context.error,
    isAuthenticated: context.isAuthenticated,
    intendedPath: context.intendedPath,
    
    // Enhanced security state
    securityLevel: context.securityLevel,
    sessionTimeout: context.sessionTimeout,
    lastActivity: context.lastActivity,
    
    // Authentication methods
    login: context.login,
    register: context.register,
    logout: context.logout,
    clearError: context.clearError,
    requireAuth: context.requireAuth,
    setIntendedPath: context.setIntendedPath,
    refreshSession: context.refreshSession,
    updateUserProfile: context.updateUserProfile,
    
    // Security methods
    enableTwoFactor: context.enableTwoFactor,
    changePassword: context.changePassword,
    validateSession: context.validateSession,
    
    // Utility methods
    hasPermission: context.hasPermission,
    isProfileComplete: context.isProfileComplete,
  }), [context]);

  // Enhanced login with security features
  const enhancedLogin = useCallback(async (credentials, options = {}) => {
    console.log('🔐 Enhanced login attempt for:', credentials.username);
    
    // Pre-login security checks
    if (context.securityLevel === 'high' && context.failedAttempts >= 3) {
      throw new Error('Account temporarily locked due to multiple failed attempts');
    }
    
    return await context.login(credentials, options);
  }, [context]);

  // Enhanced logout with cleanup
  const enhancedLogout = useCallback(async (reason = 'user_initiated') => {
    console.log(`🔐 Enhanced logout initiated: ${reason}`);
    
    // Analytics logging
    if (window.gtag) {
      window.gtag('event', 'logout', {
        event_category: 'authentication',
        event_label: reason
      });
    }
    
    await context.logout();
  }, [context]);

  // Session validation
  const validateSession = useCallback(() => {
    const token = localStorage.getItem('accessToken');
    if (!token) return false;
    
    // Check token expiration
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const isExpired = payload.exp * 1000 < Date.now();
      
      if (isExpired) {
        console.warn('🔐 Session expired');
        enhancedLogout('session_expired');
        return false;
      }
      
      return true;
    } catch (error) {
      console.error('🔐 Token validation failed:', error);
      return false;
    }
  }, [enhancedLogout]);

  // Permission checking
  const hasPermission = useCallback((permission) => {
    if (!context.user?.permissions) return false;
    return context.user.permissions.includes(permission);
  }, [context.user]);

  // Profile completion check
  const isProfileComplete = useCallback(() => {
    const user = context.user;
    if (!user) return false;
    
    const requiredFields = ['email', 'username'];
    return requiredFields.every(field => user[field]);
  }, [context.user]);

  return {
    ...authState,
    login: enhancedLogin,
    logout: enhancedLogout,
    validateSession,
    hasPermission,
    isProfileComplete,
  };
};

export default useAuth;