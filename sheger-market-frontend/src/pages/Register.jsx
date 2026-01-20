// src/pages/Register.jsx
import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import useAuth from '../hooks/useAuth';

// Floating Input Component
const FloatingInput = ({ label, type = 'text', value, onChange, error, ...props }) => {
  const [isFocused, setIsFocused] = useState(false);

  return (
    <div className="relative mb-6">
      <div className={`relative bg-white/10 backdrop-blur-xl border-2 rounded-2xl transition-all duration-500 ${
        error ? 'border-red-400/50 shake' : 
        isFocused ? 'border-orange-400/50 border-2' : 'border-white/20'
      }`}>
        <input
          type={type}
          value={value}
          onChange={onChange}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          className="w-full px-6 py-6 bg-transparent text-white text-lg placeholder-white/50 outline-none rounded-2xl"
          placeholder=" "
          {...props}
        />
        <label className={`absolute left-6 transition-all duration-300 pointer-events-none ${
          isFocused || value ? 
          'top-2 text-sm text-orange-300' : 
          'top-1/2 transform -translate-y-1/2 text-white/70 text-lg'
        }`}>
          {label}
        </label>
      </div>
      {error && (
        <div className="text-red-300 text-sm mt-2 flex items-center gap-2">
          <span>⚠️</span>
          {error}
        </div>
      )}
    </div>
  );
};

// Password Strength Indicator
const PasswordStrength = ({ password }) => {
  const getStrength = (pass) => {
    let strength = 0;
    if (pass.length >= 8) strength++;
    if (pass.match(/[a-z]/) && pass.match(/[A-Z]/)) strength++;
    if (pass.match(/\d/)) strength++;
    if (pass.match(/[^a-zA-Z\d]/)) strength++;
    return strength;
  };

  const strength = getStrength(password);
  const strengthLabels = ['Very Weak', 'Weak', 'Fair', 'Strong', 'Very Strong'];
  const strengthColors = ['bg-red-500', 'bg-orange-500', 'bg-yellow-500', 'bg-blue-500', 'bg-green-500'];

  return (
    <div className="mb-6">
      <div className="flex gap-1 mb-2">
        {[1, 2, 3, 4, 5].map((index) => (
          <div
            key={index}
            className={`h-2 flex-1 rounded-full transition-all duration-500 ${
              index <= strength ? strengthColors[strength - 1] : 'bg-white/20'
            }`}
          ></div>
        ))}
      </div>
      <div className="text-white/70 text-sm">
        Password Strength: <span className={`font-semibold ${
          strength >= 4 ? 'text-green-300' : 
          strength >= 3 ? 'text-blue-300' : 
          strength >= 2 ? 'text-yellow-300' : 'text-red-300'
        }`}>
          {strengthLabels[strength]}
        </span>
      </div>
    </div>
  );
};

// Animated Background
const AnimatedBackground = () => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    let animationFrameId;

    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    class FloatingOrb {
      constructor() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.size = Math.random() * 80 + 20;
        this.speedX = Math.random() * 0.3 - 0.15;
        this.speedY = Math.random() * 0.3 - 0.15;
        this.color = `rgba(${Math.random() * 100 + 155}, ${Math.random() * 100 + 155}, 255, ${Math.random() * 0.1 + 0.05})`;
      }

      update() {
        this.x += this.speedX;
        this.y += this.speedY;

        if (this.x > canvas.width + this.size) this.x = -this.size;
        else if (this.x < -this.size) this.x = canvas.width + this.size;
        if (this.y > canvas.height + this.size) this.y = -this.size;
        else if (this.y < -this.size) this.y = canvas.height + this.size;
      }

      draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size / 2, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.fill();

        // Glow effect
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size / 2 + 10, 0, Math.PI * 2);
        ctx.fillStyle = this.color.replace('0.1', '0.03');
        ctx.fill();
      }
    }

    const orbs = [];
    for (let i = 0; i < 20; i++) {
      orbs.push(new FloatingOrb());
    }

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      orbs.forEach(orb => {
        orb.update();
        orb.draw();
      });

      animationFrameId = requestAnimationFrame(animate);
    };

    resizeCanvas();
    animate();
    window.addEventListener('resize', resizeCanvas);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', resizeCanvas);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 pointer-events-none"
      style={{ background: 'transparent' }}
    />
  );
};

const Register = () => {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    first_name: '',
    last_name: '',
    phone_number: '',
    password: '',
    password2: '',
    user_type: 'customer'
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  
  const { register } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const handleMouseMove = (e) => {
      setMousePosition({ x: e.clientX, y: e.clientY });
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Enhanced validation
    if (formData.password !== formData.password2) {
      setError('Passwords do not match');
      setLoading(false);
      return;
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters long');
      setLoading(false);
      return;
    }

    if (!formData.email.includes('@')) {
      setError('Please enter a valid email address');
      setLoading(false);
      return;
    }

    try {
      const result = await register(formData);
      
      if (result.success) {
        // Show success message
        setTimeout(() => {
          navigate('/products');
        }, 1500);
      } else {
        setError(result.error);
      }
    } catch (error) {
      setError('An unexpected error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-900 via-blue-900 to-purple-900 relative overflow-hidden">
      {/* Animated Background */}
      <AnimatedBackground />
      
      {/* Mouse Follow Gradient */}
      <div 
        className="pointer-events-none fixed inset-0 z-0 transition-all duration-100"
        style={{
          background: `radial-gradient(600px at ${mousePosition.x}px ${mousePosition.y}px, rgba(72, 187, 120, 0.15), transparent 80%)`
        }}
      ></div>

      <div className="relative z-10 min-h-screen flex items-center justify-center py-12 px-4">
        <div className="max-w-2xl w-full">
          {/* Header */}
          <div className="text-center mb-12">
            <Link to="/" className="inline-block mb-8">
              <div className="flex items-center gap-4 justify-center">
                <div className="w-16 h-16 bg-gradient-to-r from-green-500 to-blue-500 rounded-2xl flex items-center justify-center shadow-2xl">
                  <span className="text-2xl text-white">👑</span>
                </div>
                <div>
                  <h1 className="text-4xl font-black bg-gradient-to-r from-green-400 to-blue-400 bg-clip-text text-transparent">
                    SHEGER
                  </h1>
                  <p className="text-white/80 text-sm font-semibold">ELITE MEMBERSHIP</p>
                </div>
              </div>
            </Link>
            
            <h2 className="text-4xl lg:text-5xl font-black text-white mb-4 drop-shadow-2xl">
              Join the Elite
            </h2>
            <p className="text-xl text-white/70 drop-shadow-lg">
              Create your premium account and unlock exclusive benefits
            </p>
          </div>

          {/* Register Card */}
          <div className="bg-white/10 backdrop-blur-xl rounded-3xl p-8 border border-white/20 shadow-2xl relative overflow-hidden">
            {/* Shine Effect */}
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent transform -skew-x-12 translate-x-[-100%] hover:translate-x-[100%] transition-transform duration-1000 rounded-3xl"></div>
            
            {error && (
              <div className="bg-red-500/20 backdrop-blur-lg border border-red-400/30 text-red-200 px-6 py-4 rounded-2xl mb-6 flex items-center gap-3 animate-shake">
                <span className="text-xl">⚠️</span>
                <span className="font-semibold">{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-2">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FloatingInput
                  label="First Name"
                  name="first_name"
                  type="text"
                  value={formData.first_name}
                  onChange={handleChange}
                />

                <FloatingInput
                  label="Last Name"
                  name="last_name"
                  type="text"
                  value={formData.last_name}
                  onChange={handleChange}
                />
              </div>

              <FloatingInput
                label="Username *"
                name="username"
                type="text"
                required
                value={formData.username}
                onChange={handleChange}
              />

              <FloatingInput
                label="Email Address *"
                name="email"
                type="email"
                required
                value={formData.email}
                onChange={handleChange}
              />

              <FloatingInput
                label="Phone Number"
                name="phone_number"
                type="tel"
                value={formData.phone_number}
                onChange={handleChange}
                placeholder="+251 ..."
              />

              <div className="relative mb-6">
                <div className="relative bg-white/10 backdrop-blur-xl border-2 border-white/20 rounded-2xl transition-all duration-500 focus-within:border-green-400/50">
                  <select
                    name="user_type"
                    value={formData.user_type}
                    onChange={handleChange}
                    className="w-full px-6 py-6 bg-transparent text-white text-lg outline-none rounded-2xl appearance-none"
                  >
                    <option value="customer" className="bg-gray-800 text-white">Customer</option>
                    <option value="farmer" className="bg-gray-800 text-white">Farmer</option>
                    <option value="vendor" className="bg-gray-800 text-white">Vendor</option>
                  </select>
                  <div className="absolute right-6 top-1/2 transform -translate-y-1/2 text-white/70 pointer-events-none">
                    ▼
                  </div>
                </div>
                <label className="absolute left-6 top-2 text-sm text-green-300 pointer-events-none">
                  Account Type
                </label>
              </div>

              <FloatingInput
                label="Password *"
                name="password"
                type="password"
                required
                value={formData.password}
                onChange={handleChange}
              />

              <PasswordStrength password={formData.password} />

              <FloatingInput
                label="Confirm Password *"
                name="password2"
                type="password"
                required
                value={formData.password2}
                onChange={handleChange}
              />

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-green-500 to-blue-500 text-white py-6 rounded-2xl font-bold text-lg shadow-2xl hover:from-green-600 hover:to-blue-600 transform hover:-translate-y-1 transition-all duration-500 disabled:opacity-50 disabled:transform-none relative overflow-hidden group"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent transform -skew-x-12 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000"></div>
                <span className="relative z-10 flex items-center justify-center gap-3">
                  {loading ? (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
                      CREATING ELITE ACCOUNT...
                    </>
                  ) : (
                    <>
                      <span className="text-xl">👑</span>
                      JOIN THE ELITE
                    </>
                  )}
                </span>
              </button>
            </form>

            {/* Benefits Section */}
            <div className="mt-8 p-6 bg-white/5 backdrop-blur-lg rounded-2xl border border-white/10">
              <h3 className="font-bold text-white mb-4 flex items-center gap-2">
                <span className="text-green-300">🎁</span>
                Elite Membership Benefits
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-white/80 text-sm">
                <div className="flex items-center gap-2">
                  <span className="text-green-300">✓</span>
                  <span>Exclusive Product Access</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-green-300">✓</span>
                  <span>Priority Customer Support</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-green-300">✓</span>
                  <span>Early Access to Sales</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-green-300">✓</span>
                  <span>Free Premium Delivery</span>
                </div>
              </div>
            </div>

            <div className="mt-8 text-center">
              <p className="text-white/70">
                Already part of the elite?{' '}
                <Link to="/login" className="text-green-300 font-bold hover:text-green-200 transition-colors duration-300 drop-shadow-lg">
                  Access Your Account
                </Link>
              </p>
            </div>
          </div>

          {/* Trust Badges */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8">
            {[
              { icon: "🔒", text: "Secure" },
              { icon: "🚀", text: "Fast" },
              { icon: "⭐", text: "Premium" },
              { icon: "💎", text: "Elite" }
            ].map((item, index) => (
              <div key={index} className="text-center bg-white/10 backdrop-blur-lg rounded-2xl p-4 border border-white/10 group hover:bg-white/15 transition-all duration-500">
                <div className="text-2xl mb-2 text-green-300 group-hover:scale-110 transition-transform duration-300">{item.icon}</div>
                <div className="text-white/90 text-sm font-semibold group-hover:text-white transition-colors duration-300">{item.text}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Floating Elements */}
      <div className="absolute top-20 right-10 w-4 h-4 bg-green-400 rounded-full opacity-50 animate-bounce"></div>
      <div className="absolute top-40 left-20 w-3 h-3 bg-blue-400 rounded-full opacity-50 animate-bounce delay-300"></div>
      <div className="absolute bottom-32 right-20 w-5 h-5 bg-purple-400 rounded-full opacity-50 animate-bounce delay-700"></div>
    </div>
  );
};

export default Register;