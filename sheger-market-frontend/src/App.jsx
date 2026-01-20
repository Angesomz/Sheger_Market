// src/App.jsx
import React, { useEffect, useState, useCallback } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation, Navigate } from 'react-router-dom';
import { AuthProvider, SECURITY_LEVELS } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import useAuth from './hooks/useAuth';
import ErrorBoundary from './components/ErrorBoundary';
import Home from './pages/Home';
import Products from './pages/Products';
import Login from './pages/Login';
import Register from './pages/Register';
import Cart from './pages/Cart';
import { initializeApp } from './utils/backendCheck';
import './App.css';

// Enhanced Protected Route Component
const ProtectedRoute = ({ children, requiredPermissions = [] }) => {
  const { isAuthenticated, loading, user, hasPermission } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-purple-50 to-orange-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-gray-200 border-t-orange-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Verifying authentication...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    // Redirect to login with return URL
    return <Navigate to={`/login?from=${encodeURIComponent(location.pathname)}`} replace />;
  }

  // Check permissions if required
  if (requiredPermissions.length > 0 && !requiredPermissions.every(hasPermission)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-red-50 to-orange-100">
        <div className="text-center max-w-md mx-4">
          <div className="text-6xl mb-4">🚫</div>
          <h1 className="text-3xl font-bold text-gray-900 mb-4">Access Denied</h1>
          <p className="text-gray-600 mb-6">
            You don't have permission to access this page.
          </p>
          <Link 
            to="/"
            className="bg-gradient-to-r from-orange-500 to-red-500 text-white px-6 py-3 rounded-lg font-semibold hover:from-orange-600 hover:to-red-600 transition-all duration-300"
          >
            Go Home
          </Link>
        </div>
      </div>
    );
  }

  return children;
};

// Enhanced Navigation Component with Auth State
const Navigation = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const location = useLocation();
  
  const isActiveLink = (path) => location.pathname === path;

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  return (
    <nav className="bg-white/95 backdrop-blur-xl shadow-2xl border-b border-gray-200/60 sticky top-0 z-50 transition-all duration-300 hover:bg-white/98">
      <div className="max-w-8xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          {/* Enhanced Logo */}
          <div className="flex items-center space-x-4">
            <Link 
              to="/" 
              className="flex items-center space-x-3 group transition-all duration-300 hover:scale-105"
            >
              <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-red-500 rounded-2xl flex items-center justify-center shadow-2xl group-hover:shadow-3xl transition-all duration-500">
                <span className="text-xl text-white font-bold">🛍️</span>
              </div>
              <div className="flex flex-col">
                <span className="text-2xl font-black bg-gradient-to-r from-orange-500 to-red-500 bg-clip-text text-transparent leading-tight">
                  Sheger Market
                </span>
                <span className="text-xs bg-gradient-to-r from-green-500 to-emerald-500 text-white px-2 py-1 rounded-full font-bold shadow-sm -mt-1">
                  PREMIUM
                </span>
              </div>
            </Link>
          </div>
          
          {/* Enhanced Navigation Links */}
          <div className="flex items-center space-x-2">
            <Link 
              to="/" 
              className={`px-5 py-3 rounded-2xl font-semibold transition-all duration-300 flex items-center gap-3 group ${
                isActiveLink('/') 
                  ? 'bg-gradient-to-r from-orange-500 to-red-500 text-white shadow-2xl transform scale-105' 
                  : 'text-gray-700 hover:text-orange-600 hover:bg-orange-50 hover:shadow-lg'
              }`}
            >
              <span className="text-lg transition-transform duration-300 group-hover:scale-110">🏠</span>
              <span>Home</span>
            </Link>
            
            <Link 
              to="/products" 
              className={`px-5 py-3 rounded-2xl font-semibold transition-all duration-300 flex items-center gap-3 group ${
                isActiveLink('/products') 
                  ? 'bg-gradient-to-r from-orange-500 to-red-500 text-white shadow-2xl transform scale-105' 
                  : 'text-gray-700 hover:text-orange-600 hover:bg-orange-50 hover:shadow-lg'
              }`}
            >
              <span className="text-lg transition-transform duration-300 group-hover:scale-110">🛍️</span>
              <span>Products</span>
            </Link>
            
            <Link 
              to="/cart" 
              className={`px-5 py-3 rounded-2xl font-semibold transition-all duration-300 flex items-center gap-3 group ${
                isActiveLink('/cart') 
                  ? 'bg-gradient-to-r from-orange-500 to-red-500 text-white shadow-2xl transform scale-105' 
                  : 'text-gray-700 hover:text-orange-600 hover:bg-orange-50 hover:shadow-lg'
              }`}
            >
              <span className="text-lg transition-transform duration-300 group-hover:scale-110">🛒</span>
              <span>Cart</span>
              <span className="bg-orange-500 text-white text-xs px-2 py-1 rounded-full font-bold min-w-6 h-6 flex items-center justify-center">
                3
              </span>
            </Link>
            
            {/* Enhanced Auth State Display */}
            {isAuthenticated ? (
              <div className="flex items-center space-x-4">
                {/* User Profile */}
                <div className="flex items-center space-x-3 bg-gradient-to-r from-green-50 to-emerald-50 px-4 py-2 rounded-2xl border border-green-200">
                  <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-emerald-500 rounded-full flex items-center justify-center text-white font-bold text-sm shadow-lg">
                    {user?.initials || 'U'}
                  </div>
                  <div className="flex flex-col">
                    <span className="text-sm font-semibold text-gray-900 leading-tight">
                      {user?.displayName || user?.username}
                    </span>
                    <span className="text-xs text-gray-500">Welcome back! 👋</span>
                  </div>
                </div>
                
                {/* Logout Button */}
                <button
                  onClick={handleLogout}
                  className="px-5 py-3 rounded-2xl font-semibold bg-gradient-to-r from-gray-500 to-gray-700 text-white hover:from-gray-600 hover:to-gray-800 transition-all duration-300 flex items-center gap-2 hover:shadow-lg hover:transform hover:-translate-y-0.5"
                >
                  <span>🚪</span>
                  <span>Logout</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-3">
                <Link 
                  to="/login" 
                  className={`px-5 py-3 rounded-2xl font-semibold transition-all duration-300 flex items-center gap-3 group ${
                    isActiveLink('/login') 
                      ? 'bg-gradient-to-r from-blue-500 to-cyan-500 text-white shadow-2xl transform scale-105' 
                      : 'text-gray-700 hover:text-blue-600 hover:bg-blue-50 hover:shadow-lg'
                  }`}
                >
                  <span className="text-lg transition-transform duration-300 group-hover:scale-110">🔐</span>
                  <span>Login</span>
                </Link>
                
                <Link 
                  to="/register" 
                  className="bg-gradient-to-r from-orange-500 to-red-500 text-white px-6 py-3 rounded-2xl font-semibold transition-all duration-300 hover:from-orange-600 hover:to-red-600 shadow-2xl hover:shadow-3xl transform hover:-translate-y-0.5 hover:scale-105 flex items-center gap-3 group"
                >
                  <span className="text-lg transition-transform duration-300 group-hover:scale-110">✨</span>
                  <span>Join Free</span>
                  <span className="text-lg transition-transform duration-300 group-hover:scale-110">🚀</span>
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

// Enhanced Loading Component
const AppLoading = () => (
  <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-purple-50 to-orange-50 relative overflow-hidden">
    {/* Animated Background */}
    <div className="absolute inset-0 overflow-hidden">
      <div className="absolute -top-40 -right-40 w-80 h-80 bg-orange-400/20 rounded-full blur-3xl animate-pulse"></div>
      <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-red-500/20 rounded-full blur-3xl animate-pulse delay-1000"></div>
      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-yellow-400/10 rounded-full blur-3xl animate-pulse delay-500"></div>
    </div>
    
    <div className="text-center relative z-10">
      {/* Animated Logo */}
      <div className="mb-8 transform animate-float">
        <div className="w-24 h-24 bg-gradient-to-br from-orange-500 to-red-500 rounded-3xl flex items-center justify-center shadow-3xl mx-auto mb-6 relative">
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent transform -skew-x-12 animate-shine rounded-3xl"></div>
          <span className="text-3xl text-white">🛍️</span>
        </div>
      </div>
      
      {/* Enhanced Spinner */}
      <div className="relative mb-8">
        <div className="animate-spin rounded-full h-20 w-20 border-4 border-gray-200 border-t-orange-500 mx-auto mb-4"></div>
        <div className="animate-ping absolute top-0 left-1/2 transform -translate-x-1/2 rounded-full h-20 w-20 bg-orange-500 opacity-20"></div>
      </div>
      
      <h2 className="text-4xl font-black text-gray-900 mb-4 bg-gradient-to-r from-orange-500 to-red-500 bg-clip-text text-transparent animate-pulse">
        Starting Sheger Market
      </h2>
      <p className="text-gray-600 text-lg mb-2">Initializing premium Ethiopian marketplace...</p>
      <p className="text-gray-500 text-sm">Loading advanced features</p>
      
      {/* Enhanced Loading Dots */}
      <div className="flex justify-center mt-6 space-x-2">
        {[0, 1, 2, 3, 4].map((dot) => (
          <div
            key={dot}
            className="w-3 h-3 bg-gradient-to-r from-orange-500 to-red-500 rounded-full animate-bounce shadow-lg"
            style={{ 
              animationDelay: `${dot * 0.1}s`,
              animationDuration: '0.6s'
            }}
          ></div>
        ))}
      </div>
      
      {/* Security Badge */}
      <div className="mt-8 inline-flex items-center gap-2 bg-green-500/10 backdrop-blur-sm rounded-full px-4 py-2 border border-green-400/30">
        <span className="text-green-500 text-lg">🛡️</span>
        <span className="text-green-700 text-sm font-semibold">Secure Connection Established</span>
      </div>
    </div>
  </div>
);

// Enhanced Error Boundary Wrapper
const EnhancedErrorBoundary = ({ children }) => (
  <ErrorBoundary
    fallback={(
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-red-50 to-orange-100">
        <div className="text-center max-w-2xl mx-4">
          <div className="text-8xl mb-6 animate-bounce">😵</div>
          <h1 className="text-4xl font-black text-gray-900 mb-4">Unexpected Error</h1>
          <p className="text-gray-600 text-lg mb-6 leading-relaxed">
            We encountered an unexpected error while loading the application. 
            Our team has been notified and is working to resolve the issue.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={() => window.location.reload()}
              className="bg-gradient-to-r from-orange-500 to-red-500 text-white px-8 py-4 rounded-2xl font-semibold hover:from-orange-600 hover:to-red-600 transition-all duration-300 transform hover:-translate-y-1 shadow-2xl hover:shadow-3xl"
            >
              🔄 Reload Application
            </button>
            <Link 
              to="/"
              className="bg-gradient-to-r from-gray-500 to-gray-700 text-white px-8 py-4 rounded-2xl font-semibold hover:from-gray-600 hover:to-gray-800 transition-all duration-300 transform hover:-translate-y-1 shadow-2xl hover:shadow-3xl"
            >
              🏠 Go to Homepage
            </Link>
          </div>
          <p className="text-gray-500 text-sm mt-6">
            If the problem persists, please contact our support team.
          </p>
        </div>
      </div>
    )}
  >
    {children}
  </ErrorBoundary>
);

// Enhanced Footer Component
const EnhancedFooter = () => {
  const currentYear = new Date().getFullYear();
  
  return (
    <footer className="bg-gradient-to-br from-gray-900 to-gray-800 text-white relative overflow-hidden">
      {/* Footer Background Pattern */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute top-0 left-0 w-64 h-64 bg-orange-500 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 right-0 w-64 h-64 bg-red-500 rounded-full blur-3xl"></div>
      </div>
      
      <div className="relative z-10 max-w-8xl mx-auto py-16 px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
          {/* Brand Section */}
          <div className="text-center md:text-left">
            <div className="flex items-center justify-center md:justify-start mb-6 space-x-3">
              <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-red-500 rounded-2xl flex items-center justify-center shadow-2xl">
                <span className="text-xl text-white font-bold">🛍️</span>
              </div>
              <div className="flex flex-col">
                <span className="text-2xl font-black bg-gradient-to-r from-orange-400 to-red-400 bg-clip-text text-transparent">
                  Sheger Market
                </span>
                <span className="text-xs bg-gradient-to-r from-green-500 to-emerald-500 text-white px-2 py-1 rounded-full font-bold -mt-1">
                  ETHIOPIA
                </span>
              </div>
            </div>
            <p className="text-gray-300 text-sm leading-relaxed mb-4">
              Ethiopia's premier online marketplace for authentic products, 
              connecting buyers and sellers across the nation.
            </p>
            <div className="flex space-x-4 justify-center md:justify-start">
              {['📘', '📷', '🐦', '💼'].map((icon, index) => (
                <button
                  key={index}
                  className="w-10 h-10 bg-white/10 backdrop-blur-sm rounded-xl flex items-center justify-center hover:bg-white/20 transition-all duration-300 hover:scale-110 hover:shadow-lg"
                >
                  <span className="text-lg">{icon}</span>
                </button>
              ))}
            </div>
          </div>
          
          {/* Quick Links */}
          <div className="text-center md:text-left">
            <h3 className="text-lg font-bold text-white mb-6 uppercase tracking-wider">
              Quick Links
            </h3>
            <div className="space-y-3">
              {['Browse Products', 'Become a Seller', 'Delivery Info', 'Support Center'].map((link, index) => (
                <Link 
                  key={index}
                  to="/products" 
                  className="text-gray-300 hover:text-orange-300 text-sm block transition-all duration-300 hover:translate-x-1 hover:underline hover:underline-offset-2"
                >
                  {link}
                </Link>
              ))}
            </div>
          </div>
          
          {/* Customer Service */}
          <div className="text-center md:text-left">
            <h3 className="text-lg font-bold text-white mb-6 uppercase tracking-wider">
              Support
            </h3>
            <div className="space-y-3 text-sm text-gray-300">
              <p className="flex items-center justify-center md:justify-start gap-2">
                <span>📞</span>
                <span>+251 911 223 344</span>
              </p>
              <p className="flex items-center justify-center md:justify-start gap-2">
                <span>✉️</span>
                <span>support@shegermarket.com</span>
              </p>
              <p className="flex items-center justify-center md:justify-start gap-2">
                <span>🕒</span>
                <span>24/7 Ethiopian Support</span>
              </p>
              <p className="flex items-center justify-center md:justify-start gap-2">
                <span>📍</span>
                <span>Addis Ababa, Ethiopia</span>
              </p>
            </div>
          </div>
          
          {/* Newsletter */}
          <div className="text-center md:text-left">
            <h3 className="text-lg font-bold text-white mb-6 uppercase tracking-wider">
              Stay Updated
            </h3>
            <p className="text-gray-300 text-sm mb-4">
              Get the latest updates on new products and exclusive offers.
            </p>
            <div className="flex flex-col space-y-3">
              <input
                type="email"
                placeholder="Your email address"
                className="px-4 py-3 bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl text-white placeholder-gray-400 outline-none focus:border-orange-400 transition-all duration-300"
              />
              <button className="bg-gradient-to-r from-orange-500 to-red-500 text-white py-3 rounded-xl font-semibold hover:from-orange-600 hover:to-red-600 transition-all duration-300 transform hover:-translate-y-0.5 shadow-lg hover:shadow-xl">
                Subscribe 🚀
              </button>
            </div>
          </div>
        </div>
        
        {/* Enhanced Bottom Bar */}
        <div className="mt-16 pt-8 border-t border-white/10 text-center">
          <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
            <p className="text-gray-400 text-sm">
              © {currentYear} Sheger Market. All rights reserved. | Proudly Ethiopian 🇪🇹
            </p>
            <div className="flex space-x-6 text-sm text-gray-400">
              <Link to="/privacy" className="hover:text-orange-300 transition-colors duration-300">
                Privacy Policy
              </Link>
              <Link to="/terms" className="hover:text-orange-300 transition-colors duration-300">
                Terms of Service
              </Link>
              <Link to="/cookies" className="hover:text-orange-300 transition-colors duration-300">
                Cookie Policy
              </Link>
            </div>
          </div>
          <p className="text-gray-500 text-xs mt-4">
            Built with ❤️ for Ethiopia | Running in Enhanced Demo Mode
          </p>
        </div>
      </div>
    </footer>
  );
};

// Main App Component
function App() {
  const [appLoading, setAppLoading] = useState(true);
  const [appError, setAppError] = useState(null);
  const [appInitialized, setAppInitialized] = useState(false);

  const initializeApplication = useCallback(async () => {
    try {
      console.log('🚀 Enhanced App Initialization Started...');
      
      // Initialize core services
      await initializeApp();
      
      // Simulate additional setup tasks
      await new Promise(resolve => setTimeout(resolve, 800));
      
      console.log('✅ Enhanced App Initialization Completed');
      setAppInitialized(true);
      
      // Log app start for analytics
      if (window.gtag) {
        window.gtag('event', 'app_start', {
          event_category: 'application',
          event_label: 'enhanced_demo'
        });
      }
    } catch (error) {
      console.error('❌ Enhanced App Initialization Failed:', error);
      setAppError(error.message);
    }
  }, []);

  useEffect(() => {
    const initApp = async () => {
      // Minimum loading time for better UX (1.5 seconds)
      const minLoadingTime = new Promise(resolve => setTimeout(resolve, 1500));
      
      try {
        await Promise.all([initializeApplication(), minLoadingTime]);
      } catch (error) {
        setAppError(error.message);
      } finally {
        setAppLoading(false);
      }
    };

    initApp();
  }, [initializeApplication]);

  // Enhanced error state
  if (appError) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-red-50 to-orange-100 relative overflow-hidden">
        {/* Error Background */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-red-400/20 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-orange-400/20 rounded-full blur-3xl animate-pulse delay-1000"></div>
        </div>
        
        <div className="text-center max-w-2xl mx-4 relative z-10">
          <div className="text-8xl mb-6 animate-bounce">🚨</div>
          <h1 className="text-4xl font-black text-gray-900 mb-4">Application Error</h1>
          <p className="text-gray-600 text-lg mb-6 leading-relaxed">
            We're unable to start Sheger Market at the moment. This might be due to 
            network issues or temporary service unavailability.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-8">
            <button
              onClick={() => window.location.reload()}
              className="bg-gradient-to-r from-orange-500 to-red-500 text-white px-8 py-4 rounded-2xl font-semibold hover:from-orange-600 hover:to-red-600 transition-all duration-300 transform hover:-translate-y-1 shadow-2xl hover:shadow-3xl flex items-center justify-center gap-2"
            >
              <span>🔄</span>
              <span>Reload Application</span>
            </button>
          </div>
          <details className="text-left bg-white/50 backdrop-blur-sm rounded-2xl p-4 border border-gray-200">
            <summary className="cursor-pointer text-sm text-gray-600 font-semibold mb-2">
              Technical Details
            </summary>
            <pre className="text-xs text-gray-500 mt-2 p-3 bg-gray-100 rounded-lg overflow-auto max-h-40">
              {appError}
            </pre>
          </details>
        </div>
      </div>
    );
  }

  if (appLoading) {
    return <AppLoading />;
  }

  return (
    <EnhancedErrorBoundary>
      <AuthProvider>
        <CartProvider>
          <Router>
            <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50/30 to-purple-50/30 flex flex-col">
              <Navigation />
              <main className="flex-1">
                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/products" element={<Products />} />
                  <Route path="/login" element={<Login />} />
                  <Route path="/register" element={<Register />} />
                  <Route 
                    path="/cart" 
                    element={
                      <ProtectedRoute>
                        <Cart />
                      </ProtectedRoute>
                    } 
                  />
                  {/* Admin route example */}
                  <Route 
                    path="/admin" 
                    element={
                      <ProtectedRoute requiredPermissions={['admin']}>
                        <div className="min-h-screen flex items-center justify-center">
                          <div className="text-center">
                            <h1 className="text-4xl font-bold text-gray-900 mb-4">Admin Panel</h1>
                            <p className="text-gray-600">Welcome to the admin dashboard</p>
                          </div>
                        </div>
                      </ProtectedRoute>
                    } 
                  />
                  {/* Enhanced 404 page */}
                  <Route path="*" element={
                    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-purple-50">
                      <div className="text-center max-w-2xl mx-4">
                        <div className="text-9xl font-black bg-gradient-to-r from-orange-500 to-red-500 bg-clip-text text-transparent mb-6">
                          404
                        </div>
                        <h1 className="text-3xl font-black text-gray-900 mb-4">Page Not Found</h1>
                        <p className="text-gray-600 text-lg mb-8 leading-relaxed">
                          The page you're looking for doesn't exist or has been moved. 
                          Let's get you back to shopping!
                        </p>
                        <div className="flex flex-col sm:flex-row gap-4 justify-center">
                          <Link 
                            to="/"
                            className="bg-gradient-to-r from-orange-500 to-red-500 text-white px-8 py-4 rounded-2xl font-semibold hover:from-orange-600 hover:to-red-600 transition-all duration-300 transform hover:-translate-y-1 shadow-2xl hover:shadow-3xl"
                          >
                            🏠 Go Home
                          </Link>
                          <Link 
                            to="/products"
                            className="bg-gradient-to-r from-gray-500 to-gray-700 text-white px-8 py-4 rounded-2xl font-semibold hover:from-gray-600 hover:to-gray-800 transition-all duration-300 transform hover:-translate-y-1 shadow-2xl hover:shadow-3xl"
                          >
                            🛍️ Browse Products
                          </Link>
                        </div>
                      </div>
                    </div>
                  } />
                </Routes>
              </main>
              <EnhancedFooter />
            </div>
          </Router>
        </CartProvider>
      </AuthProvider>
    </EnhancedErrorBoundary>
  );
}

export default App;