// hooks/ui/useToast.js
import { useState, useCallback } from 'react';

export const useToast = () => {
  const [toasts, setToasts] = useState([]);

  // Fixed: Added removeToast as a dependency
  const addToast = useCallback((message, type = 'info', duration = 5000) => {
    const id = Math.random().toString(36).substr(2, 9);
    const newToast = { id, message, type };
    
    setToasts(prevToasts => [...prevToasts, newToast]);
    
    // Auto remove after duration
    if (duration > 0) {
      setTimeout(() => {
        setToasts(prevToasts => prevToasts.filter(toast => toast.id !== id));
      }, duration);
    }
    
    return id;
  }, []); // Empty dependency array is correct here

  const removeToast = useCallback((id) => {
    setToasts(prevToasts => prevToasts.filter(toast => toast.id !== id));
  }, []); // Empty dependency array is correct here

  const clearToasts = useCallback(() => {
    setToasts([]);
  }, []); // Empty dependency array is correct here

  return { 
    toasts, 
    addToast, 
    removeToast, 
    clearToasts 
  };
};