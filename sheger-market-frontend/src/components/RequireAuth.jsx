// src/components/RequireAuth.jsx
import { useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import useAuth from '../hooks/useAuth';

const RequireAuth = ({ children, fallback = null }) => {
  const { isAuthenticated, requireAuth } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (!isAuthenticated) {
      // Store the current path so we can return after login
      requireAuth(location.pathname);
      navigate(`/login?from=${encodeURIComponent(location.pathname)}`, { 
        replace: true 
      });
    }
  }, [isAuthenticated, requireAuth, navigate, location]);

  if (isAuthenticated) {
    return children;
  }

  return fallback;
};

export default RequireAuth;