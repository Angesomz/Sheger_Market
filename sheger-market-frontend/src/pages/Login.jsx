// src/pages/Login.jsx
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import useAuth from '../hooks/useAuth';

// Optimized Particle Background
const OptimizedParticleBackground = React.memo(() => {
  const canvasRef = useRef(null);
  const animationFrameId = useRef(null);
  const particlesRef = useRef([]);
  const mouseRef = useRef({ x: -1000, y: -1000 });

  const init = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    // Create optimized particles
    particlesRef.current = [];
    const particleCount = Math.min(80, Math.floor((canvas.width * canvas.height) / 5000));

    for (let i = 0; i < particleCount; i++) {
      particlesRef.current.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        size: Math.random() * 2 + 1,
        speedX: (Math.random() - 0.5) * 0.5,
        speedY: (Math.random() - 0.5) * 0.5,
        color: `rgba(255, 255, 255, ${Math.random() * 0.3 + 0.2})`
      });
    }
  }, []);

  const animate = useCallback(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw particles
    particlesRef.current.forEach(particle => {
      // Simple mouse interaction
      const dx = particle.x - mouseRef.current.x;
      const dy = particle.y - mouseRef.current.y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      
      if (distance < 150) {
        particle.x -= dx * 0.02;
        particle.y -= dy * 0.02;
      }

      // Update position
      particle.x += particle.speedX;
      particle.y += particle.speedY;

      // Boundary check
      if (particle.x < 0 || particle.x > canvas.width) particle.speedX *= -1;
      if (particle.y < 0 || particle.y > canvas.height) particle.speedY *= -1;

      // Draw particle
      ctx.beginPath();
      ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
      ctx.fillStyle = particle.color;
      ctx.fill();
    });

    animationFrameId.current = requestAnimationFrame(animate);
  }, []);

  const handleMouseMove = useCallback((e) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    mouseRef.current.x = e.clientX - rect.left;
    mouseRef.current.y = e.clientY - rect.top;
  }, []);

  useEffect(() => {
    init();
    animate();

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('resize', init);

    return () => {
      if (animationFrameId.current) {
        cancelAnimationFrame(animationFrameId.current);
      }
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', init);
    };
  }, [init, animate, handleMouseMove]);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 pointer-events-none"
      style={{ background: 'transparent' }}
    />
  );
});

// Optimized Floating Elements
const OptimizedFloatingElements = React.memo(() => {
  const elements = [
    { emoji: "🌟", size: 35, x: 8, y: 15 },
    { emoji: "🪙", size: 30, x: 88, y: 75 },
    { emoji: "🌶️", size: 28, x: 12, y: 65 },
    { emoji: "☕", size: 40, x: 92, y: 20 },
  ];

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {elements.map((element, index) => (
        <div
          key={index}
          className="absolute pointer-events-none select-none"
          style={{
            left: `${element.x}%`,
            top: `${element.y}%`,
            fontSize: `${element.size}px`,
            animation: `float ${4 + index * 0.5}s ease-in-out infinite`,
            animationDelay: `${index * 0.3}s`,
            filter: 'drop-shadow(0 0 10px rgba(255, 255, 255, 0.3))'
          }}
        >
          {element.emoji}
        </div>
      ))}
    </div>
  );
});

// Optimized Floating Input
const FloatingInput = React.memo(({ 
  label, 
  type = 'text', 
  value, 
  onChange, 
  error, 
  icon, 
  disabled,
  ...props 
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const inputRef = useRef(null);

  const handleFocus = () => setIsFocused(true);
  const handleBlur = () => setIsFocused(false);

  return (
    <div className="relative mb-6">
      <div 
        className={`relative bg-white/10 backdrop-blur-xl border-2 rounded-2xl transition-all duration-300 overflow-hidden ${
          error ? 'border-red-400' : 
          isFocused ? 'border-yellow-400 scale-[1.02]' : 
          'border-white/20 hover:border-white/30'
        } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
      >
        {icon && (
          <div className={`absolute left-4 top-1/2 transform -translate-y-1/2 text-xl transition-colors duration-300 ${
            isFocused ? 'text-yellow-300' : 'text-white/60'
          }`}>
            {icon}
          </div>
        )}
        
        <input
          ref={inputRef}
          type={type}
          value={value}
          onChange={onChange}
          onFocus={handleFocus}
          onBlur={handleBlur}
          disabled={disabled}
          className={`w-full bg-transparent text-white placeholder-white/40 outline-none transition-all duration-300 font-medium ${
            icon ? 'pl-12 pr-4 py-4' : 'px-4 py-4'
          } ${disabled ? 'cursor-not-allowed' : ''}`}
          placeholder=" "
          {...props}
        />
        
        <label className={`absolute left-4 transition-all duration-300 pointer-events-none font-medium ${
          isFocused || value ? 
          'top-2 text-sm text-yellow-300' : 
          'top-1/2 transform -translate-y-1/2 text-white/60'
        } ${icon ? 'left-12' : ''}`}>
          {label}
        </label>
      </div>
      
      {error && (
        <div className="text-red-300 text-sm mt-2 flex items-center gap-2">
          <span>⚠️</span>
          <span>{error}</span>
        </div>
      )}
    </div>
  );
});

// Optimized Loading Spinner
const LoadingSpinner = ({ size = 'medium' }) => {
  const sizes = {
    small: 'w-5 h-5',
    medium: 'w-6 h-6',
    large: 'w-8 h-8'
  };

  return (
    <div className={`${sizes[size]} rounded-full border-2 border-white/20 border-t-yellow-400 animate-spin`} />
  );
};

// Security Badge Component
const SecurityBadge = React.memo(() => (
  <div className="flex items-center justify-center gap-3 bg-green-500/10 backdrop-blur-xl rounded-xl p-3 border border-green-400/20 mb-6">
    <div className="text-xl">🛡️</div>
    <div className="text-left">
      <div className="text-green-300 font-bold text-sm">Secure Authentication</div>
      <div className="text-green-200/70 text-xs">Your credentials are protected</div>
    </div>
  </div>
));

// Success Animation Component
const SuccessAnimation = React.memo(() => (
  <div className="text-center">
    <div className="w-20 h-20 mx-auto mb-6 relative">
      <div className="w-full h-full border-4 border-green-400 rounded-full animate-ping absolute opacity-20"></div>
      <div className="w-full h-full border-4 border-green-400 rounded-full flex items-center justify-center">
        <span className="text-3xl text-green-400">✓</span>
      </div>
    </div>
    <h2 className="text-3xl font-black text-white mb-4">Welcome Back! 🇪🇹</h2>
    <p className="text-white/80">Authentication successful! Redirecting...</p>
  </div>
));

// Main Login Component
const Login = () => {
  const [formData, setFormData] = useState({
    username: '',
    password: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [shake, setShake] = useState(false);
  
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from = new URLSearchParams(location.search).get('from') || '/';

  // Redirect on successful authentication
  useEffect(() => {
    if (isAuthenticated && success) {
      const timer = setTimeout(() => {
        navigate(from, { replace: true });
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [isAuthenticated, success, navigate, from]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.username.trim() || !formData.password) {
      setError('Please fill in all fields');
      setShake(true);
      setTimeout(() => setShake(false), 600);
      return;
    }

    setLoading(true);
    setError('');

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const result = await login(formData);
      
      if (result.success) {
        setSuccess(true);
      } else {
        throw new Error(result.error || 'Authentication failed');
      }
    } catch (error) {
      setError(error.message);
      setShake(true);
      setTimeout(() => setShake(false), 600);
    } finally {
      setLoading(false);
    }
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  // Show success state
  if (isAuthenticated && success) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-orange-900 to-red-900 flex items-center justify-center relative overflow-hidden">
        <OptimizedParticleBackground />
        <OptimizedFloatingElements />
        <div className="text-center text-white relative z-10 px-4 max-w-md">
          <SuccessAnimation />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-orange-900 to-red-900 relative overflow-hidden">
      {/* Background Effects */}
      <OptimizedParticleBackground />
      <OptimizedFloatingElements />

      <div className="relative z-10 min-h-screen flex items-center justify-center p-4">
        <div className={`max-w-md w-full transform transition-all duration-300 ${shake ? 'animate-shake' : ''}`}>
          
          {/* Header */}
          <div className="text-center mb-8">
            <Link to="/" className="inline-block mb-6">
              <div className="flex items-center gap-4 bg-white/10 backdrop-blur-xl rounded-2xl p-4 border border-white/20">
                <div className="w-16 h-16 bg-gradient-to-br from-red-500 via-yellow-500 to-green-500 rounded-2xl flex items-center justify-center">
                  <span className="text-2xl text-white">🛍️</span>
                </div>
                <div className="text-left">
                  <h1 className="text-4xl font-black bg-gradient-to-r from-yellow-300 to-orange-300 bg-clip-text text-transparent">
                    SHEGER
                  </h1>
                  <p className="text-white/80 text-sm font-semibold">PREMIUM MARKET</p>
                </div>
              </div>
            </Link>
            
            <h2 className="text-4xl font-black text-white mb-2">Welcome Back</h2>
            <p className="text-white/70">Sign in to your Ethiopian marketplace</p>
          </div>

          {/* Login Card */}
          <div className="bg-white/10 backdrop-blur-xl rounded-3xl p-6 border border-white/20 shadow-xl">
            <SecurityBadge />

            {error && (
              <div className="bg-red-500/20 border border-red-400/30 text-red-200 px-4 py-3 rounded-xl mb-4 flex items-center gap-3">
                <span>⚠️</span>
                <span className="font-medium">{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <FloatingInput
                label="Username or Email"
                name="username"
                type="text"
                value={formData.username}
                onChange={handleChange}
                error={error && !error.includes('password') ? error : ''}
                icon="👤"
                disabled={loading}
              />

              <div className="relative">
                <FloatingInput
                  label="Password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  value={formData.password}
                  onChange={handleChange}
                  error={error && error.includes('password') ? error : ''}
                  icon="🔒"
                  disabled={loading}
                />
                <button
                  type="button"
                  onClick={togglePasswordVisibility}
                  className={`absolute right-4 top-1/2 transform -translate-y-1/2 text-lg ${
                    loading ? 'text-white/30' : 'text-white/60 hover:text-yellow-300'
                  }`}
                  disabled={loading}
                >
                  {showPassword ? '👁️' : '👁️‍🗨️'}
                </button>
              </div>

              <div className="flex items-center justify-between mb-4">
                <label className="flex items-center gap-2 text-white/70 cursor-pointer">
                  <input
                    type="checkbox"
                    className="w-4 h-4 accent-yellow-500 rounded"
                    disabled={loading}
                  />
                  <span className="text-sm">Remember me</span>
                </label>
                <Link 
                  to="/forgot-password" 
                  className="text-yellow-300 text-sm hover:text-yellow-200 transition-colors"
                >
                  Forgot Password?
                </Link>
              </div>

              <button
                type="submit"
                disabled={loading || !formData.username || !formData.password}
                className="w-full bg-gradient-to-r from-yellow-500 to-orange-500 text-white py-4 rounded-2xl font-bold shadow-lg hover:from-yellow-600 hover:to-orange-600 transform hover:scale-105 transition-all duration-300 disabled:opacity-50 disabled:transform-none disabled:cursor-not-allowed relative overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent transform -skew-x-12 translate-x-[-100%] hover:translate-x-[100%] transition-transform duration-1000" />
                
                <span className="relative z-10 flex items-center justify-center gap-2">
                  {loading ? (
                    <>
                      <LoadingSpinner size="small" />
                      <span>SIGNING IN...</span>
                    </>
                  ) : (
                    <>
                      <span>🔐</span>
                      <span>SIGN IN</span>
                      <span>→</span>
                    </>
                  )}
                </span>
              </button>
            </form>

            {/* Demo Info */}
            <div className="mt-6 p-4 bg-white/5 rounded-xl border border-white/10">
              <h3 className="font-bold text-white mb-2 text-sm flex items-center gap-2">
                <span className="text-yellow-300">🎮</span>
                Demo Credentials
              </h3>
              <div className="text-white/70 space-y-1 text-xs">
                <p><strong>Username:</strong> demo_user</p>
                <p><strong>Password:</strong> any_password</p>
              </div>
            </div>

            {/* Registration Link */}
            <div className="mt-6 text-center">
              <p className="text-white/70 text-sm">
                New to Sheger Market?{' '}
                <Link 
                  to="/register" 
                  className="text-yellow-300 font-bold hover:text-yellow-200 transition-colors"
                >
                  Create account
                </Link>
              </p>
            </div>
          </div>

          {/* Features Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mt-6">
            {[
              { icon: "🚚", text: "Fast Delivery" },
              { icon: "💳", text: "Secure Pay" },
              { icon: "⭐", text: "5-Star Quality" },
              { icon: "🇪🇹", text: "Ethiopian" }
            ].map((item, index) => (
              <div 
                key={index} 
                className="text-center bg-white/5 rounded-lg p-2 border border-white/10 hover:bg-white/10 transition-colors"
              >
                <div className="text-lg mb-1">{item.icon}</div>
                <div className="text-white/70 text-xs font-medium">{item.text}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Custom CSS */}
      <style jsx>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-8px); }
          75% { transform: translateX(8px); }
        }
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-10px); }
        }
        .animate-shake {
          animation: shake 0.5s ease-in-out;
        }
        .animate-float {
          animation: float 4s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
};

export default Login;