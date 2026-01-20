// src/pages/Home.jsx
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import useAuth from '../hooks/useAuth';

// 🚀 Advanced 3D Interactive Galaxy System
const InteractiveGalaxy = React.memo(() => {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const animationFrameId = useRef(null);
  const mouseRef = useRef({ x: -1000, y: -1000, radius: 200 });
  const timeRef = useRef(0);
  const particlesRef = useRef([]);

  class StarParticle {
    constructor(canvas) {
      this.canvas = canvas;
      this.reset();
      this.color = this.getEthiopianColor();
      this.size = Math.random() * 2 + 1;
      this.speed = 0.1 + Math.random() * 0.2;
      this.angle = Math.random() * Math.PI * 2;
    }

    getEthiopianColor() {
      const colors = [
        'rgba(234, 67, 53, 0.8)',    // Red
        'rgba(251, 188, 5, 0.8)',    // Yellow
        'rgba(57, 181, 74, 0.8)',    // Green
        'rgba(66, 133, 244, 0.8)',   // Blue
      ];
      return colors[Math.floor(Math.random() * colors.length)];
    }

    reset() {
      this.x = Math.random() * this.canvas.width;
      this.y = Math.random() * this.canvas.height;
      this.vx = (Math.random() - 0.5) * 2;
      this.vy = (Math.random() - 0.5) * 2;
    }

    update() {
      // Mouse interaction
      const dx = this.x - mouseRef.current.x;
      const dy = this.y - mouseRef.current.y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      
      if (distance < mouseRef.current.radius) {
        const force = (mouseRef.current.radius - distance) / mouseRef.current.radius;
        const angle = Math.atan2(dy, dx);
        this.vx += Math.cos(angle) * force * 2;
        this.vy += Math.sin(angle) * force * 2;
      }

      // Movement with boundaries
      this.x += this.vx;
      this.y += this.vy;

      if (this.x < 0 || this.x > this.canvas.width) this.vx *= -1;
      if (this.y < 0 || this.y > this.canvas.height) this.vy *= -1;
    }

    draw(ctx) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fillStyle = this.color;
      ctx.shadowBlur = 15;
      ctx.shadowColor = this.color;
      ctx.fill();
      ctx.restore();
    }
  }

  const init = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const container = containerRef.current;
    canvas.width = container.clientWidth;
    canvas.height = container.clientHeight;

    // Create particles
    particlesRef.current = [];
    const particleCount = Math.min(200, Math.floor((canvas.width * canvas.height) / 1500));
    
    for (let i = 0; i < particleCount; i++) {
      particlesRef.current.push(new StarParticle(canvas));
    }
  }, []);

  const drawNebula = useCallback((ctx) => {
    const gradient = ctx.createRadialGradient(
      ctx.canvas.width / 2, 
      ctx.canvas.height / 2, 
      0,
      ctx.canvas.width / 2, 
      ctx.canvas.height / 2, 
      Math.max(ctx.canvas.width, ctx.canvas.height) * 0.8
    );
    
    gradient.addColorStop(0, 'rgba(234, 67, 53, 0.15)');
    gradient.addColorStop(0.3, 'rgba(251, 188, 5, 0.08)');
    gradient.addColorStop(0.6, 'rgba(57, 181, 74, 0.1)');
    gradient.addColorStop(1, 'rgba(66, 133, 244, 0.05)');
    
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  }, []);

  const drawConnections = useCallback((ctx) => {
    const particles = particlesRef.current;
    
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance < 120) {
          const opacity = 0.3 * (1 - distance / 120);
          ctx.save();
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(255, 255, 255, ${opacity})`;
          ctx.lineWidth = 0.8;
          ctx.stroke();
          ctx.restore();
        }
      }
    }
  }, []);

  const animate = useCallback(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!ctx) return;

    timeRef.current += 0.016;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    drawNebula(ctx);
    drawConnections(ctx);

    particlesRef.current.forEach(particle => {
      particle.update();
      particle.draw(ctx);
    });

    animationFrameId.current = requestAnimationFrame(animate);
  }, [drawNebula, drawConnections]);

  const handleMouseMove = useCallback((e) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    mouseRef.current.x = e.clientX - rect.left;
    mouseRef.current.y = e.clientY - rect.top;
  }, []);

  const handleResize = useCallback(() => {
    init();
  }, [init]);

  useEffect(() => {
    init();
    animate();

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('resize', handleResize);

    return () => {
      if (animationFrameId.current) {
        cancelAnimationFrame(animationFrameId.current);
      }
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', handleResize);
    };
  }, [init, animate, handleMouseMove, handleResize]);

  return (
    <div ref={containerRef} className="absolute inset-0 overflow-hidden">
      <canvas
        ref={canvasRef}
        className="absolute inset-0"
        style={{ background: 'transparent' }}
      />
    </div>
  );
});

// 🌟 Enhanced Floating Elements with Physics
const FloatingElements = React.memo(() => {
  const elements = [
    { emoji: "🌟", size: 55, x: 5, y: 10 },
    { emoji: "🪙", size: 45, x: 90, y: 60 },
    { emoji: "🌶️", size: 42, x: 8, y: 50 },
    { emoji: "☕", size: 52, x: 92, y: 15 },
    { emoji: "🎵", size: 48, x: 4, y: 70 },
    { emoji: "🏺", size: 50, x: 96, y: 40 },
    { emoji: "🌍", size: 46, x: 15, y: 85 },
    { emoji: "🔥", size: 44, x: 85, y: 8 },
    { emoji: "⚡", size: 40, x: 12, y: 25 },
    { emoji: "💎", size: 38, x: 88, y: 75 },
  ];

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {elements.map((element, index) => (
        <div
          key={index}
          className="absolute pointer-events-none"
          style={{
            left: `${element.x}%`,
            top: `${element.y}%`,
            fontSize: `${element.size}px`,
            animation: `float ${5 + index}s ease-in-out infinite`,
            animationDelay: `${index * 0.3}s`,
            filter: 'drop-shadow(0 0 20px rgba(255, 255, 255, 0.6))',
            zIndex: 1
          }}
        >
          {element.emoji}
        </div>
      ))}
    </div>
  );
});

// 🎯 Advanced Interactive Card with 3D Effects
const InteractiveCard = React.memo(({ 
  icon, 
  title, 
  description, 
  stats,
  gradient = 'from-orange-500/20 to-red-500/20',
  delay = 0 
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const cardRef = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setTimeout(() => setIsVisible(true), delay);
        }
      },
      { threshold: 0.1 }
    );

    if (cardRef.current) {
      observer.observe(cardRef.current);
    }

    return () => observer.disconnect();
  }, [delay]);

  return (
    <div 
      ref={cardRef}
      className={`group cursor-pointer transition-all duration-700 ${
        isVisible ? 'opacity-100 transform-none' : 'opacity-0 translate-y-10'
      }`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Enhanced Glow Effect */}
      <div className={`absolute -inset-2 rounded-3xl bg-gradient-to-r ${gradient} blur-xl opacity-0 group-hover:opacity-50 transition-all duration-500`}></div>
      
      <div className="relative bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl p-8 transition-all duration-500 group-hover:bg-white/15 group-hover:border-white/30 group-hover:transform group-hover:scale-105 shadow-2xl overflow-hidden">
        
        {/* Animated Background */}
        <div className={`absolute inset-0 bg-gradient-to-br ${gradient} opacity-0 group-hover:opacity-25 transition-opacity duration-500`}></div>
        
        {/* Enhanced Icon Container */}
        <div className="relative w-20 h-20 bg-gradient-to-br from-white/25 to-white/15 rounded-2xl flex items-center justify-center mx-auto mb-6 border border-white/40 group-hover:from-white/35 group-hover:to-white/25 transition-all duration-500 group-hover:scale-110 group-hover:rotate-6 shadow-lg">
          <span className="text-3xl transition-transform duration-500 group-hover:scale-110">{icon}</span>
        </div>
        
        {/* Content */}
        <h3 className="font-bold text-white text-xl text-center mb-4 group-hover:text-orange-300 transition-colors duration-300 relative z-10">
          {title}
        </h3>
        <p className="text-white/80 text-base text-center leading-relaxed mb-6 group-hover:text-white/90 transition-colors duration-300 relative z-10">
          {description}
        </p>
        
        {/* Enhanced Stats */}
        {stats && (
          <div className="flex justify-center gap-6 relative z-10">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="text-xl font-black text-orange-400">{stat.value}</div>
                <div className="text-white/60 text-sm">{stat.label}</div>
              </div>
            ))}
          </div>
        )}
        
        {/* Enhanced Hover Line */}
        <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-0 h-1.5 bg-gradient-to-r from-orange-400 to-red-400 group-hover:w-4/5 transition-all duration-500 rounded-full"></div>
      </div>
    </div>
  );
});

// 📊 Enhanced Statistics Counter
const StatisticsCounter = React.memo(({ number, label, suffix = '', delay }) => {
  const [count, setCount] = useState(0);
  const [isVisible, setIsVisible] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
        }
      },
      { threshold: 0.3 }
    );

    if (ref.current) {
      observer.observe(ref.current);
    }

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (isVisible) {
      const target = parseInt(number.replace(/[^0-9]/g, ''));
      const duration = 2000;
      const steps = 60;
      const step = target / steps;
      let current = 0;

      const timer = setInterval(() => {
        current += step;
        if (current >= target) {
          setCount(target);
          clearInterval(timer);
        } else {
          setCount(Math.floor(current));
        }
      }, duration / steps);

      return () => clearInterval(timer);
    }
  }, [isVisible, number]);

  return (
    <div 
      ref={ref}
      className="text-center p-8 group cursor-pointer transition-all duration-300 hover:scale-110 hover:bg-white/5 rounded-3xl"
    >
      <div className="text-5xl md:text-6xl font-black bg-gradient-to-r from-orange-400 to-red-400 bg-clip-text text-transparent mb-4">
        {count}{suffix}
      </div>
      <div className="text-white/80 font-semibold text-base">
        {label}
      </div>
    </div>
  );
});

// 🎯 Premium Interactive Button
const PremiumButton = React.memo(({ 
  children, 
  variant = 'primary',
  size = 'large',
  onClick,
  className = '',
  ...props 
}) => {
  const [isHovered, setIsHovered] = useState(false);
  
  const baseClasses = 'font-bold rounded-xl transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 inline-flex items-center justify-center relative overflow-hidden group transform hover:scale-105 active:scale-95';
  
  const variants = {
    primary: 'bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white focus:ring-orange-500 shadow-lg hover:shadow-xl',
    secondary: 'bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white focus:ring-green-500 shadow-lg hover:shadow-xl',
    outline: 'border-2 border-white/40 text-white hover:bg-white hover:text-gray-900 focus:ring-white backdrop-blur-sm bg-white/10 hover:bg-white/20',
  };
  
  const sizes = {
    medium: 'px-8 py-4 text-base',
    large: 'px-10 py-5 text-lg',
    xl: 'px-12 py-6 text-xl',
  };

  const classes = `${baseClasses} ${variants[variant]} ${sizes[size]} ${className}`;

  return (
    <button 
      className={classes} 
      onClick={onClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      {...props}
    >
      {/* Enhanced Shine Effect */}
      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent transform -skew-x-12 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000"></div>
      
      <span className="relative z-10 flex items-center gap-3">
        {children}
      </span>
    </button>
  );
});

// 🎪 Enhanced Cultural Showcase
const CulturalShowcase = React.memo(() => {
  const culturalItems = [
    {
      image: "🏺",
      title: "Traditional Crafts",
      description: "Handcrafted artifacts and traditional Ethiopian artwork",
      items: "1,500+ Products"
    },
    {
      image: "👗",
      title: "Cultural Attire",
      description: "Authentic Ethiopian traditional clothing and accessories",
      items: "1,000+ Designs"
    },
    {
      image: "🌶️",
      title: "Spices & Ingredients",
      description: "Fresh Ethiopian spices and traditional cooking ingredients",
      items: "200+ Varieties"
    },
    {
      image: "☕",
      title: "Ethiopian Coffee",
      description: "Premium Ethiopian coffee beans and traditional coffee sets",
      items: "80+ Selections"
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
      {culturalItems.map((item, index) => (
        <div key={index} className="group text-center cursor-pointer transition-all duration-500 hover:scale-110">
          <div className="text-7xl mb-6 transition-transform duration-500 group-hover:scale-110 group-hover:rotate-6">
            {item.image}
          </div>
          <h3 className="font-bold text-white text-xl mb-3 group-hover:text-orange-300 transition-colors duration-300">
            {item.title}
          </h3>
          <p className="text-white/70 text-base mb-3 group-hover:text-white/90 transition-colors duration-300">
            {item.description}
          </p>
          <div className="text-orange-400 text-base font-semibold">
            {item.items}
          </div>
        </div>
      ))}
    </div>
  );
});

// 🏆 Enhanced Testimonials Section
const Testimonials = React.memo(() => {
  const testimonials = [
    {
      name: "Alem K.",
      location: "Addis Ababa",
      comment: "Sheger Market transformed how I shop for traditional products. The quality is exceptional!",
      rating: "★★★★★"
    },
    {
      name: "Michael T.",
      location: "Dire Dawa",
      comment: "Fast delivery and authentic products. I trust Sheger Market for all my Ethiopian shopping needs.",
      rating: "★★★★★"
    },
    {
      name: "Sara M.",
      location: "Bahir Dar",
      comment: "The customer service is amazing! They truly understand Ethiopian customer needs.",
      rating: "★★★★★"
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
      {testimonials.map((testimonial, index) => (
        <div key={index} className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl p-8 transition-all duration-500 hover:bg-white/15 hover:border-white/30 hover:scale-105">
          <div className="text-yellow-400 text-xl mb-4">{testimonial.rating}</div>
          <p className="text-white/80 text-base mb-6 italic leading-relaxed">"{testimonial.comment}"</p>
          <div className="border-t border-white/20 pt-4">
            <div className="font-semibold text-white text-base">{testimonial.name}</div>
            <div className="text-white/60 text-sm">{testimonial.location}</div>
          </div>
        </div>
      ))}
    </div>
  );
});

// 🚀 Enhanced Scroll Indicator
const ScrollIndicator = React.memo(({ progress, activeSection }) => {
  return (
    <>
      {/* Enhanced Scroll Progress */}
      <div className="fixed top-0 left-0 w-full h-1.5 bg-gradient-to-r from-orange-500 to-red-500 transform origin-left z-50" 
           style={{ transform: `scaleX(${progress / 100})` }} />
      
      {/* Enhanced Navigation Dots */}
      <div className="fixed right-8 top-1/2 transform -translate-y-1/2 z-40 hidden lg:flex flex-col gap-4">
        {['hero', 'features', 'cultural', 'stats', 'testimonials', 'cta'].map((section) => (
          <button
            key={section}
            className={`w-4 h-4 rounded-full transition-all duration-300 border-2 ${
              activeSection === section 
                ? 'bg-orange-500 scale-125 border-orange-300' 
                : 'bg-white/20 border-white/40 hover:bg-white/40 hover:scale-110'
            }`}
            onClick={() => document.getElementById(section)?.scrollIntoView({ behavior: 'smooth' })}
          />
        ))}
      </div>
    </>
  );
});

// 🚀 Main Home Component
const Home = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeSection, setActiveSection] = useState('hero');

  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.body.clientHeight - window.innerHeight;
      const progress = Math.min(100, (scrollTop / docHeight) * 100);
      setScrollProgress(progress);

      // Update active section based on scroll position
      const sections = ['hero', 'features', 'cultural', 'stats', 'testimonials', 'cta'];
      const currentSection = sections.find(section => {
        const element = document.getElementById(section);
        if (element) {
          const rect = element.getBoundingClientRect();
          return rect.top <= 100 && rect.bottom >= 100;
        }
        return false;
      });
      
      if (currentSection) {
        setActiveSection(currentSection);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Enhanced Features Data
  const features = [
    {
      icon: "⚡",
      title: "Lightning Fast Delivery",
      description: "Get your orders delivered across Ethiopia in record time with our optimized logistics network",
      gradient: "from-orange-500/20 to-red-500/20",
      stats: [{ value: "24h", label: "Delivery" }, { value: "50+", label: "Cities" }]
    },
    {
      icon: "🛡️",
      title: "Secure Payments",
      description: "Bank-level security with comprehensive local payment methods support",
      gradient: "from-green-500/20 to-emerald-500/20",
      stats: [{ value: "100%", label: "Secure" }, { value: "8+", label: "Methods" }]
    },
    {
      icon: "⭐",
      title: "Premium Quality",
      description: "Authentic Ethiopian products with quality guarantee and verification",
      gradient: "from-yellow-500/20 to-orange-500/20",
      stats: [{ value: "99.8%", label: "Rating" }, { value: "20K+", label: "Products" }]
    },
    {
      icon: "💬",
      title: "24/7 Amharic Support",
      description: "Dedicated multilingual support team speaking your language",
      gradient: "from-blue-500/20 to-cyan-500/20",
      stats: [{ value: "24/7", label: "Support" }, { value: "Amh/Eng", label: "Language" }]
    },
    {
      icon: "↩️",
      title: "Easy Returns",
      description: "30-day hassle-free return policy with instant processing",
      gradient: "from-purple-500/20 to-pink-500/20",
      stats: [{ value: "30", label: "Days" }, { value: "Free", label: "Returns" }]
    },
    {
      icon: "💰",
      title: "Best Price Guarantee",
      description: "We match any lower price in the market with 110% difference refund",
      gradient: "from-red-500/20 to-orange-500/20",
      stats: [{ value: "110%", label: "Guarantee" }, { value: "Match", label: "Price" }]
    }
  ];

  // Enhanced Statistics Data
  const statistics = [
    { number: "75K+", label: "Happy Customers", suffix: "+" },
    { number: "20K+", label: "Authentic Products", suffix: "+" },
    { number: "99.8%", label: "Satisfaction Rate", suffix: "%" },
    { number: "35+", label: "Cities Covered", suffix: "+" },
    { number: "2H", label: "Average Delivery", suffix: "H" },
    { number: "24/7", label: "Customer Support", suffix: "" }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-orange-900 to-red-900 relative overflow-x-hidden">
      {/* 🌌 Background Systems */}
      <InteractiveGalaxy />
      <FloatingElements />
      
      {/* 📏 Enhanced Scroll Navigation */}
      <ScrollIndicator progress={scrollProgress} activeSection={activeSection} />

      {/* 🏠 FULL-SCREEN HERO SECTION */}
      <section id="hero" className="min-h-screen flex items-center justify-center relative">
        <div className="w-full max-w-8xl mx-auto text-center px-4">
          
          {/* Enhanced Welcome Badge */}
          <div className="inline-flex items-center gap-4 bg-gradient-to-r from-orange-500/25 to-red-500/25 backdrop-blur-xl rounded-full px-8 py-4 mb-12 border border-orange-400/40 transition-all duration-500 hover:scale-105 cursor-pointer shadow-2xl">
            <span className="text-yellow-300 text-2xl animate-pulse">✨</span>
            <span className="font-bold text-white text-lg">
              እንኳን ወደ ሸገር ገበያ በደህና መጡ!
            </span>
            <span className="text-yellow-300 text-2xl animate-pulse">✨</span>
          </div>
          
          {/* Enhanced Main Heading */}
          <h1 className="text-6xl sm:text-8xl lg:text-9xl font-black mb-8 leading-none">
            <span className="bg-gradient-to-r from-yellow-400 via-orange-400 to-red-400 bg-clip-text text-transparent animate-gradient">
              SHEGER
            </span>
            <br />
            <span className="text-white">MARKET</span>
          </h1>
          
          {/* Enhanced Subheading */}
          <p className="text-2xl sm:text-3xl lg:text-4xl mb-12 text-white/90 max-w-6xl mx-auto leading-relaxed">
            Ethiopia's <span className="font-semibold text-orange-300">Premier Digital Marketplace</span> for 
            <span className="font-semibold text-yellow-300"> Authentic Heritage</span> and 
            <span className="font-semibold text-green-300"> Modern Convenience</span>
          </p>
          
          {/* Enhanced CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-6 justify-center items-center mb-16">
            <PremiumButton 
              size="xl"
              onClick={() => navigate('/products')}
              className="w-full sm:w-auto min-w-80"
            >
              🛍️ EXPLORE ETHIOPIAN PRODUCTS
            </PremiumButton>
              
            {!isAuthenticated ? (
              <PremiumButton 
                variant="secondary"
                size="xl"
                onClick={() => navigate('/register')}
                className="w-full sm:w-auto min-w-80"
              >
                👑 JOIN SHEGER FAMILY
              </PremiumButton>
            ) : (
              <div className="bg-white/15 backdrop-blur-xl px-8 py-6 rounded-2xl border border-white/30 transition-all duration-500 hover:scale-105 shadow-2xl">
                <p className="font-bold text-white text-lg">
                  Welcome back, <span className="text-orange-300">{user?.username || user?.email}</span>! 👋
                </p>
                <p className="text-white/60 text-sm mt-2">ለሸገር ገበያ እንኳን በደህና መጡ</p>
              </div>
            )}
          </div>
          
          {/* Enhanced Trust Indicators */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 max-w-4xl mx-auto">
            {[
              { icon: "🚚", text: "Instant Delivery", desc: "Across Ethiopia" },
              { icon: "💳", text: "Secure Payment", desc: "Multiple Methods" },
              { icon: "⭐", text: "Premium Quality", desc: "Authentic Products" },
              { icon: "💬", text: "Amharic Support", desc: "24/7 Assistance" }
            ].map((item, index) => (
              <div key={index} className="text-center group cursor-pointer transition-all duration-300 hover:scale-110">
                <div className="text-4xl text-yellow-300 mb-3 group-hover:animate-bounce">{item.icon}</div>
                <div className="text-white/80 text-base font-semibold">{item.text}</div>
                <div className="text-white/60 text-sm">{item.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 💫 FULL-SCREEN FEATURES SECTION */}
      <section id="features" className="min-h-screen flex items-center justify-center relative">
        <div className="w-full max-w-8xl mx-auto px-4">
          <div className="text-center mb-20">
            <h2 className="text-5xl sm:text-6xl lg:text-7xl font-black text-white mb-8">
              WHY <span className="bg-gradient-to-r from-yellow-400 to-orange-400 bg-clip-text text-transparent">CHOOSE</span> SHEGER?
            </h2>
            <p className="text-xl sm:text-2xl text-white/80 max-w-4xl mx-auto">
              Experience the future of Ethiopian e-commerce with our revolutionary features and unparalleled service
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <InteractiveCard
                key={index}
                icon={feature.icon}
                title={feature.title}
                description={feature.description}
                stats={feature.stats}
                gradient={feature.gradient}
                delay={index * 100}
              />
            ))}
          </div>
        </div>
      </section>

      {/* 🎪 FULL-SCREEN CULTURAL SHOWCASE SECTION */}
      <section id="cultural" className="min-h-screen flex items-center justify-center bg-gradient-to-br from-orange-900/40 to-red-900/40">
        <div className="w-full max-w-8xl mx-auto px-4">
          <div className="text-center mb-20">
            <h2 className="text-5xl sm:text-6xl lg:text-7xl font-black text-white mb-8">
              DISCOVER <span className="bg-gradient-to-r from-green-400 to-emerald-400 bg-clip-text text-transparent">ETHIOPIAN</span> HERITAGE
            </h2>
            <p className="text-xl sm:text-2xl text-white/80 max-w-4xl mx-auto">
              Immerse yourself in authentic Ethiopian culture through our carefully curated products and experiences
            </p>
          </div>
          <CulturalShowcase />
        </div>
      </section>

      {/* 📊 FULL-SCREEN STATISTICS SECTION */}
      <section id="stats" className="min-h-screen flex items-center justify-center">
        <div className="w-full max-w-8xl mx-auto px-4">
          <div className="text-center mb-20">
            <h2 className="text-5xl sm:text-6xl lg:text-7xl font-black text-white mb-8">
              BY THE <span className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">NUMBERS</span>
            </h2>
            <p className="text-xl sm:text-2xl text-white/80 max-w-4xl mx-auto">
              Join thousands of satisfied customers who trust Sheger Market for authentic Ethiopian experiences
            </p>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6">
            {statistics.map((stat, index) => (
              <StatisticsCounter
                key={index}
                number={stat.number}
                label={stat.label}
                suffix={stat.suffix}
                delay={index * 150}
              />
            ))}
          </div>
        </div>
      </section>

      {/* 🏆 FULL-SCREEN TESTIMONIALS SECTION */}
      <section id="testimonials" className="min-h-screen flex items-center justify-center bg-gradient-to-br from-orange-900/40 to-red-900/40">
        <div className="w-full max-w-8xl mx-auto px-4">
          <div className="text-center mb-20">
            <h2 className="text-5xl sm:text-6xl lg:text-7xl font-black text-white mb-8">
              WHAT OUR <span className="bg-gradient-to-r from-yellow-400 to-orange-400 bg-clip-text text-transparent">CUSTOMERS</span> SAY
            </h2>
            <p className="text-xl sm:text-2xl text-white/80 max-w-4xl mx-auto">
              Discover why Ethiopian families trust Sheger Market for their authentic shopping needs
            </p>
          </div>
          <Testimonials />
        </div>
      </section>

      {/* 🚀 FULL-SCREEN FINAL CTA SECTION */}
      <section id="cta" className="min-h-screen flex items-center justify-center">
        <div className="w-full max-w-6xl mx-auto text-center px-4">
          <h2 className="text-5xl sm:text-6xl lg:text-7xl font-black text-white mb-8">
            READY TO <span className="bg-gradient-to-r from-yellow-400 to-orange-400 bg-clip-text text-transparent">EXPERIENCE</span> SHEGER?
          </h2>
          <p className="text-xl sm:text-2xl mb-12 text-white/80 max-w-4xl mx-auto">
            Join the Ethiopian e-commerce revolution and discover a world of authentic products delivered to your doorstep
          </p>
          <div className="flex flex-col sm:flex-row gap-6 justify-center mb-16">
            <PremiumButton 
              size="xl"
              onClick={() => navigate('/products')}
              className="w-full sm:w-auto min-w-80"
            >
              🛒 START SHOPPING NOW
            </PremiumButton>
            {!isAuthenticated && (
              <PremiumButton 
                variant="secondary"
                size="xl"
                onClick={() => navigate('/register')}
                className="w-full sm:w-auto min-w-80"
              >
                📝 CREATE PREMIUM ACCOUNT
              </PremiumButton>
            )}
          </div>
          
          {/* Enhanced Final Trust Badges */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 max-w-4xl mx-auto">
            {[
              { icon: "🚀", text: "Lightning Fast" },
              { icon: "🔒", text: "Bank-Level Secure" },
              { icon: "💎", text: "Premium Quality" },
              { icon: "❤️", text: "Customer First" }
            ].map((item, index) => (
              <div key={index} className="text-center group cursor-pointer transition-all duration-300 hover:scale-110">
                <div className="text-4xl text-yellow-300 mb-3 group-hover:animate-bounce">{item.icon}</div>
                <div className="text-white/80 text-base font-semibold">{item.text}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 👑 Enhanced Footer */}
      <footer className="relative py-12 text-center bg-gradient-to-t from-black/50 to-transparent backdrop-blur-xl border-t border-white/10">
        <div className="max-w-6xl mx-auto px-4">
          <p className="text-white/80 text-lg font-semibold mb-2">
            🇪🇹 Proudly Ethiopian | 🇪🇹 ኩሩ ኢትዮጵያዊ
          </p>
          <p className="text-white/50 text-base">
            Building the future of Ethiopian e-commerce, one authentic connection at a time
          </p>
        </div>
      </footer>

      {/* 🎨 Enhanced Custom CSS */}
      <style jsx>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px) rotate(0deg) scale(1); }
          33% { transform: translateY(-20px) rotate(2deg) scale(1.05); }
          66% { transform: translateY(-10px) rotate(-2deg) scale(0.95); }
        }
        
        @keyframes gradient {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        
        .animate-gradient {
          background-size: 200% 200%;
          animation: gradient 4s ease infinite;
        }
        
        /* Full screen sections with perfect alignment */
        section {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          position: relative;
        }
        
        /* Enhanced smooth scrolling */
        html {
          scroll-behavior: smooth;
        }
        
        /* Custom scrollbar */
        ::-webkit-scrollbar {
          width: 8px;
        }
        
        ::-webkit-scrollbar-track {
          background: rgba(255, 255, 255, 0.1);
        }
        
        ::-webkit-scrollbar-thumb {
          background: linear-gradient(to bottom, #f59e0b, #ef4444);
          border-radius: 4px;
        }
        
        ::-webkit-scrollbar-thumb:hover {
          background: linear-gradient(to bottom, #d97706, #dc2626);
        }
      `}</style>
    </div>
  );
};

export default Home;