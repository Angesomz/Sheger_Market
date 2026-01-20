// src/pages/Cart.jsx
import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import useCart from '../hooks/useCart';
import useAuth from '../hooks/useAuth';

// Ethiopian Inspired Particle Background
const EthiopianParticleBackground = () => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    let animationFrameId;
    let particles = [];

    class Particle {
      constructor() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.size = Math.random() * 2 + 1;
        this.speedX = Math.random() * 0.3 - 0.15;
        this.speedY = Math.random() * 0.3 - 0.15;
        this.color = this.getEthiopianColor();
        this.phase = Math.random() * Math.PI * 2;
      }

      getEthiopianColor() {
        const colors = [
          'rgba(234, 67, 53, 0.6)',    // Ethiopian Red
          'rgba(251, 188, 5, 0.6)',    // Ethiopian Yellow
          'rgba(57, 181, 74, 0.6)',    // Ethiopian Green
        ];
        return colors[Math.floor(Math.random() * colors.length)];
      }

      update() {
        this.phase += 0.02;
        this.x += this.speedX + Math.sin(this.phase) * 0.2;
        this.y += this.speedY + Math.cos(this.phase) * 0.2;

        if (this.x > canvas.width) this.x = 0;
        else if (this.x < 0) this.x = canvas.width;
        if (this.y > canvas.height) this.y = 0;
        else if (this.y < 0) this.y = canvas.height;
      }

      draw() {
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    const init = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      
      particles = [];
      for (let i = 0; i < 80; i++) {
        particles.push(new Particle());
      }
    };

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      // Ethiopian flag inspired gradient
      const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
      gradient.addColorStop(0, 'rgba(234, 67, 53, 0.03)');
      gradient.addColorStop(0.33, 'rgba(251, 188, 5, 0.03)');
      gradient.addColorStop(0.66, 'rgba(57, 181, 74, 0.03)');
      gradient.addColorStop(1, 'rgba(66, 133, 244, 0.03)');
      
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      particles.forEach(particle => {
        particle.update();
        particle.draw();
      });

      animationFrameId = requestAnimationFrame(animate);
    };

    init();
    animate();
    window.addEventListener('resize', init);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', init);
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

// Interactive Cart Item with Advanced Animations
const CartItem = ({ item, onUpdateQuantity, onRemove, index }) => {
  const [quantity, setQuantity] = useState(item.quantity);
  const [isRemoving, setIsRemoving] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const itemRef = useRef(null);

  useEffect(() => {
    setQuantity(item.quantity);
  }, [item.quantity]);

  const handleQuantityChange = (newQuantity) => {
    if (newQuantity >= 1 && newQuantity <= 99) {
      setQuantity(newQuantity);
      onUpdateQuantity(item.id, newQuantity);
    }
  };

  const handleRemove = () => {
    setIsRemoving(true);
    setTimeout(() => {
      onRemove(item.id);
    }, 500);
  };

  const subtotal = item.price * quantity;

  return (
    <div 
      ref={itemRef}
      className={`bg-white/10 backdrop-blur-2xl rounded-3xl border-2 border-white/20 p-6 transition-all duration-700 group ${
        isRemoving ? 'opacity-0 scale-95 -translate-x-10' : 'opacity-100 scale-100'
      } hover:bg-white/15 hover:border-white/40 hover:transform hover:scale-105 hover:rotate-1`}
      style={{ animationDelay: `${index * 100}ms` }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Shine Effect */}
      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent transform -skew-x-12 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000 rounded-3xl"></div>
      
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
        {/* Product Info */}
        <div className="flex items-center gap-6 flex-1">
          <div className="relative">
            {/* Image Container */}
            <div className="w-20 h-20 lg:w-24 lg:h-24 bg-gradient-to-br from-white/20 to-white/5 rounded-2xl flex items-center justify-center border-2 border-white/20 group-hover:from-white/30 group-hover:to-white/10 transition-all duration-500 overflow-hidden">
              <img
                src={item.image || `https://picsum.photos/120/120?random=${item.id}`}
                alt={item.name}
                className="w-16 h-16 lg:w-20 lg:h-20 object-cover rounded-xl transition-transform duration-500 group-hover:scale-110"
                onError={(e) => {
                  e.target.src = `https://picsum.photos/120/120?random=${item.id}`;
                }}
              />
            </div>
            
            {/* Quantity Badge */}
            <div className="absolute -top-2 -right-2 bg-gradient-to-r from-yellow-500 to-orange-500 text-white rounded-full w-8 h-8 flex items-center justify-center text-sm font-black shadow-2xl border-2 border-white/20">
              {quantity}
            </div>

            {/* Ethiopian Flag Dot */}
            <div className="absolute -bottom-1 -left-1 w-4 h-4 bg-gradient-to-r from-red-500 via-yellow-500 to-green-500 rounded-full border-2 border-white/20 shadow-lg"></div>
          </div>
          
          <div className="flex-1 min-w-0">
            <h3 className="text-xl lg:text-2xl font-black text-white mb-2 group-hover:text-yellow-300 transition-colors duration-300 truncate">
              {item.name}
            </h3>
            <p className="text-white/70 text-lg font-semibold">
              ${item.price.toFixed(2)} each
            </p>
            <div className="flex items-center gap-2 mt-2">
              <div className="text-lg font-black text-yellow-300">
                ${subtotal.toFixed(2)}
              </div>
              <div className="text-white/50 text-sm">
                total
              </div>
            </div>
          </div>
        </div>

        {/* Interactive Controls */}
        <div className="flex items-center gap-4">
          {/* Quantity Controls */}
          <div className="flex items-center gap-2 bg-white/10 backdrop-blur-lg rounded-2xl p-2 border-2 border-white/20">
            <button
              onClick={() => handleQuantityChange(quantity - 1)}
              className="w-10 h-10 bg-white/20 rounded-2xl flex items-center justify-center text-white text-lg font-black hover:bg-yellow-500 hover:scale-110 transition-all duration-300 disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:scale-100 shadow-lg"
              disabled={quantity <= 1}
              title="Decrease quantity"
            >
              −
            </button>
            
            <span className="w-12 text-center text-xl font-black text-white bg-white/5 rounded-xl py-2 mx-1">
              {quantity}
            </span>
            
            <button
              onClick={() => handleQuantityChange(quantity + 1)}
              className="w-10 h-10 bg-white/20 rounded-2xl flex items-center justify-center text-white text-lg font-black hover:bg-green-500 hover:scale-110 transition-all duration-300 disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:scale-100 shadow-lg"
              disabled={quantity >= 99}
              title="Increase quantity"
            >
              +
            </button>
          </div>

          {/* Remove Button */}
          <button
            onClick={handleRemove}
            className="w-12 h-12 bg-gradient-to-r from-red-500 to-pink-500 text-white rounded-2xl flex items-center justify-center hover:from-red-600 hover:to-pink-600 transition-all duration-300 shadow-2xl hover:shadow-3xl transform hover:scale-110 group/remove relative overflow-hidden"
            title="Remove from cart"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent transform -skew-x-12 translate-x-[-100%] group-hover/remove:translate-x-[100%] transition-transform duration-1000"></div>
            <span className="relative z-10 text-lg">🗑️</span>
          </button>
        </div>
      </div>

      {/* Floating Elements on Hover */}
      {isHovered && (
        <>
          <div className="absolute -top-2 -right-2 w-3 h-3 bg-yellow-400 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-500 animate-ping"></div>
          <div className="absolute -bottom-2 -left-2 w-2 h-2 bg-green-400 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-500 animate-ping delay-300"></div>
        </>
      )}
    </div>
  );
};

// Premium Cart Summary with Advanced Features
const CartSummary = ({ total, itemCount, onCheckout, isAuthenticated, shipping, discount }) => {
  const [isHovered, setIsHovered] = useState(false);
  const navigate = useNavigate();

  const subtotal = total;
  const tax = subtotal * 0.15; // 15% tax
  const finalTotal = subtotal + shipping + tax - discount;

  const handleCheckout = () => {
    if (!isAuthenticated) {
      navigate('/login?from=/cart');
      return;
    }
    
    // Show premium checkout animation
    const event = new CustomEvent('showToast', {
      detail: {
        message: '🚀 Proceeding to premium checkout...',
        type: 'success'
      }
    });
    window.dispatchEvent(event);
    
    setTimeout(() => {
      onCheckout();
    }, 1500);
  };

  return (
    <div 
      className="bg-gradient-to-br from-yellow-500/20 via-orange-500/20 to-red-500/20 backdrop-blur-2xl rounded-3xl border-2 border-yellow-400/30 p-8 relative overflow-hidden group"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Animated Background */}
      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent transform -skew-x-12 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000"></div>
      
      <div className="relative z-10">
        {/* Header */}
        <div className="text-center mb-6">
          <h3 className="text-2xl font-black text-white mb-3 flex items-center justify-center gap-3">
            <span className="text-yellow-300">📦</span>
            Order Summary
            <span className="text-yellow-300">🇪🇹</span>
          </h3>
          <div className="bg-white/10 rounded-2xl px-4 py-2 border border-white/20">
            <span className="text-white/70 font-semibold">{itemCount} </span>
            <span className="text-white/70">{itemCount === 1 ? 'item' : 'items'}</span>
          </div>
        </div>
        
        {/* Price Breakdown */}
        <div className="space-y-3 mb-6">
          <div className="flex justify-between items-center text-white/80">
            <span>Subtotal:</span>
            <span className="font-semibold">${subtotal.toFixed(2)}</span>
          </div>
          
          <div className="flex justify-between items-center text-white/80">
            <span>Shipping:</span>
            <span className="font-semibold text-green-400">
              {shipping === 0 ? 'FREE' : `$${shipping.toFixed(2)}`}
            </span>
          </div>
          
          <div className="flex justify-between items-center text-white/80">
            <span>Tax (15%):</span>
            <span className="font-semibold">${tax.toFixed(2)}</span>
          </div>
          
          {discount > 0 && (
            <div className="flex justify-between items-center text-green-400">
              <span>Discount:</span>
              <span className="font-semibold">-${discount.toFixed(2)}</span>
            </div>
          )}
          
          <div className="border-t border-white/20 pt-3 mt-3">
            <div className="flex justify-between items-center">
              <span className="text-white font-semibold text-lg">Total:</span>
              <div className="text-right">
                <div className="text-3xl font-black bg-gradient-to-r from-yellow-400 to-orange-400 bg-clip-text text-transparent">
                  ${finalTotal.toFixed(2)}
                </div>
                <div className="text-white/60 text-sm">including tax</div>
              </div>
            </div>
          </div>
        </div>
        
        {/* Action Buttons */}
        <div className="space-y-4">
          {isAuthenticated ? (
            <button
              onClick={handleCheckout}
              className="w-full bg-gradient-to-r from-green-500 to-emerald-500 text-white py-4 rounded-2xl font-black text-lg shadow-2xl hover:from-green-600 hover:to-emerald-600 transform hover:-translate-y-1 hover:shadow-3xl transition-all duration-500 relative overflow-hidden group/btn"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent transform -skew-x-12 translate-x-[-100%] group-hover/btn:translate-x-[100%] transition-transform duration-1000"></div>
              <span className="relative z-10 flex items-center justify-center gap-3">
                💳 SECURE CHECKOUT
              </span>
            </button>
          ) : (
            <Link
              to="/login?from=/cart"
              className="block w-full bg-gradient-to-r from-yellow-500 to-orange-500 text-white py-4 rounded-2xl font-black text-lg shadow-2xl hover:from-yellow-600 hover:to-orange-600 transform hover:-translate-y-1 hover:shadow-3xl transition-all duration-500 text-center relative overflow-hidden group/btn"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent transform -skew-x-12 translate-x-[-100%] group-hover/btn:translate-x-[100%] transition-transform duration-1000"></div>
              <span className="relative z-10 flex items-center justify-center gap-3">
                🔐 LOGIN TO CHECKOUT
              </span>
            </Link>
          )}
          
          <Link
            to="/products"
            className="block w-full border-2 border-white/30 text-white py-4 rounded-2xl font-bold text-lg hover:bg-white hover:text-gray-900 transition-all duration-500 text-center backdrop-blur-sm hover:border-white/50 hover:transform hover:-translate-y-0.5"
          >
            ← CONTINUE SHOPPING
          </Link>
        </div>

        {/* Trust Badges */}
        <div className="flex justify-center gap-4 mt-6 pt-6 border-t border-white/20">
          {['🔒', '🚚', '💎', '⭐'].map((icon, index) => (
            <div key={index} className="text-2xl opacity-60 hover:opacity-100 transition-opacity duration-300" title="Secure & Trusted">
              {icon}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// Premium Feature Card
const PremiumFeatureCard = ({ icon, title, description, gradient }) => (
  <div className={`bg-white/10 backdrop-blur-xl rounded-3xl p-6 border-2 border-white/20 text-center group hover:bg-white/15 transition-all duration-500 hover:transform hover:-translate-y-2 hover:shadow-2xl ${gradient}`}>
    <div className="text-4xl mb-4 text-yellow-300 group-hover:scale-110 transition-transform duration-300">{icon}</div>
    <h3 className="font-black text-white mb-2 text-lg">{title}</h3>
    <p className="text-white/70 text-sm leading-relaxed">{description}</p>
  </div>
);

// Empty Cart State
const EmptyCartState = () => {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-900 via-red-900 to-amber-900 py-12 relative overflow-hidden">
      <EthiopianParticleBackground />
      
      <div className="container mx-auto px-4 relative z-10">
        <div className="text-center mb-12">
          <h1 className="text-5xl lg:text-6xl font-black text-white mb-6 drop-shadow-2xl">
            YOUR <span className="bg-gradient-to-r from-yellow-400 to-orange-400 bg-clip-text text-transparent">ETHIOPIAN</span> CART
          </h1>
          <p className="text-xl text-white/70">Discover the finest Ethiopian products</p>
        </div>
        
        <div className="bg-white/10 backdrop-blur-2xl rounded-3xl p-12 text-center border-2 border-white/20 max-w-2xl mx-auto relative overflow-hidden group"
             onMouseEnter={() => setIsHovered(true)}
             onMouseLeave={() => setIsHovered(false)}>
          
          {/* Animated Background */}
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent transform -skew-x-12 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000"></div>
          
          <div className="relative z-10">
            <div className="text-8xl mb-6 animate-bounce">🛒</div>
            <h2 className="text-4xl font-black text-white mb-4">Your Ethiopian Cart Awaits!</h2>
            <p className="text-white/70 text-lg mb-8 max-w-md mx-auto leading-relaxed">
              Your shopping cart is ready to be filled with authentic Ethiopian treasures. 
              From traditional crafts to modern delights, discover products that tell a story.
            </p>
            
            <Link 
              to="/products" 
              className="inline-flex items-center gap-4 bg-gradient-to-r from-yellow-500 to-orange-500 text-white px-8 py-4 rounded-2xl font-black text-lg shadow-2xl hover:from-yellow-600 hover:to-orange-600 transform hover:-translate-y-1 hover:shadow-3xl transition-all duration-500 relative overflow-hidden group/btn"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent transform -skew-x-12 translate-x-[-100%] group-hover/btn:translate-x-[100%] transition-transform duration-1000"></div>
              <span className="relative z-10 flex items-center gap-3">
                🛍️ EXPLORE ETHIOPIAN PRODUCTS
              </span>
            </Link>
          </div>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12">
          <PremiumFeatureCard
            icon="🇪🇹"
            title="Authentic Ethiopian"
            description="Genuine products sourced directly from Ethiopian artisans and farmers"
            gradient="hover:border-yellow-400/50"
          />
          <PremiumFeatureCard
            icon="🚚"
            title="Fast Nationwide Delivery"
            description="Quick delivery across Ethiopia with real-time tracking"
            gradient="hover:border-green-400/50"
          />
          <PremiumFeatureCard
            icon="💎"
            title="Premium Quality"
            description="Every product meets our high standards for quality and authenticity"
            gradient="hover:border-blue-400/50"
          />
        </div>
      </div>
    </div>
  );
};

// Main Cart Component
const Cart = () => {
  const { items, removeFromCart, updateQuantity, getCartTotal, clearCart, getCartItemsCount } = useCart();
  const { isAuthenticated } = useAuth();
  const [shipping] = useState(0); // Free shipping
  const [discount] = useState(0); // No discount by default

  const handleCheckout = () => {
    // Show premium checkout experience
    const event = new CustomEvent('showToast', {
      detail: {
        message: '🎉 Welcome to Sheger Market Premium Checkout!',
        type: 'success',
        duration: 3000
      }
    });
    window.dispatchEvent(event);
    
    // In a real app, this would navigate to checkout page
    setTimeout(() => {
      alert('🚀 Premium checkout experience coming soon!\n\nYour Ethiopian products are waiting for you!');
    }, 2000);
  };

  const handleClearCart = () => {
    const event = new CustomEvent('showToast', {
      detail: {
        message: '🗑️ Cart cleared successfully!',
        type: 'info'
      }
    });
    window.dispatchEvent(event);
    clearCart();
  };

  if (items.length === 0) {
    return <EmptyCartState />;
  }

  const total = getCartTotal();
  const itemCount = getCartItemsCount();

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-900 via-red-900 to-amber-900 py-12 relative overflow-hidden">
      <EthiopianParticleBackground />
      
      <div className="container mx-auto px-4 relative z-10">
        {/* Premium Header */}
        <div className="text-center mb-12">
          <h1 className="text-5xl lg:text-6xl font-black text-white mb-6 drop-shadow-2xl">
            YOUR <span className="bg-gradient-to-r from-yellow-400 to-orange-400 bg-clip-text text-transparent">ETHIOPIAN</span> CART
          </h1>
          
          {/* Stats and Actions */}
          <div className="flex flex-col sm:flex-row gap-6 justify-center items-center mb-8">
            <div className="bg-white/10 backdrop-blur-xl rounded-2xl px-6 py-3 border-2 border-white/20">
              <span className="text-white/70 font-semibold">Total Items:</span>
              <span className="ml-2 text-2xl font-black text-yellow-300">{itemCount}</span>
            </div>
            
            <div className="bg-white/10 backdrop-blur-xl rounded-2xl px-6 py-3 border-2 border-white/20">
              <span className="text-white/70 font-semibold">Cart Total:</span>
              <span className="ml-2 text-2xl font-black text-green-300">${total.toFixed(2)}</span>
            </div>
            
            <button
              onClick={handleClearCart}
              className="bg-gradient-to-r from-red-500 to-pink-500 text-white px-6 py-3 rounded-2xl font-black shadow-2xl hover:from-red-600 hover:to-pink-600 transform hover:scale-105 transition-all duration-300 flex items-center gap-2"
            >
              🗑️ CLEAR CART
            </button>
          </div>
        </div>

        {/* Main Cart Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-6">
            {items.map((item, index) => (
              <CartItem
                key={`${item.id}-${index}`}
                item={item}
                onUpdateQuantity={updateQuantity}
                onRemove={removeFromCart}
                index={index}
              />
            ))}
          </div>

          {/* Cart Summary */}
          <div className="lg:col-span-1">
            <CartSummary
              total={total}
              itemCount={itemCount}
              onCheckout={handleCheckout}
              isAuthenticated={isAuthenticated}
              shipping={shipping}
              discount={discount}
            />
          </div>
        </div>

        {/* Premium Ethiopian Services */}
        <div className="bg-white/10 backdrop-blur-2xl rounded-3xl p-8 border-2 border-white/20 mb-8">
          <h3 className="text-2xl font-black text-white mb-6 text-center flex items-center justify-center gap-3">
            <span className="text-yellow-300">✨</span>
            Premium Ethiopian Services
            <span className="text-yellow-300">🇪🇹</span>
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { 
                icon: "🎁", 
                service: "Gift Wrapping", 
                desc: "Traditional Ethiopian gift wrapping",
                color: "from-yellow-500 to-orange-500"
              },
              { 
                icon: "⚡", 
                service: "Express Delivery", 
                desc: "Same-day in Addis Ababa",
                color: "from-green-500 to-emerald-500"
              },
              { 
                icon: "💎", 
                service: "VIP Support", 
                desc: "Dedicated customer service",
                color: "from-blue-500 to-cyan-500"
              },
              { 
                icon: "🔒", 
                service: "Quality Guarantee", 
                desc: "Authenticity guaranteed",
                color: "from-purple-500 to-pink-500"
              }
            ].map((service, index) => (
              <div key={index} className="text-center group">
                <div className={`w-16 h-16 bg-gradient-to-r ${service.color} rounded-2xl flex items-center justify-center mx-auto mb-3 border-2 border-white/20 group-hover:scale-110 transition-all duration-500 shadow-lg`}>
                  <span className="text-2xl text-white">{service.icon}</span>
                </div>
                <div className="font-black text-white mb-1 text-lg">{service.service}</div>
                <div className="text-white/70 text-sm leading-tight">{service.desc}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Trust & Security Section */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <PremiumFeatureCard
            icon="🚚"
            title="Free Ethiopian Delivery"
            description="Free delivery on orders over $50 across major Ethiopian cities"
            gradient="hover:border-yellow-400/50"
          />
          <PremiumFeatureCard
            icon="↩️"
            title="Easy Returns"
            description="30-day hassle-free return policy for all Ethiopian products"
            gradient="hover:border-green-400/50"
          />
          <PremiumFeatureCard
            icon="🛡️"
            title="Secure Payment"
            description="Bank-level security with local Ethiopian payment options"
            gradient="hover:border-blue-400/50"
          />
        </div>
      </div>

      {/* Custom Animations */}
      <style jsx>{`
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        .cart-item {
          animation: fadeInUp 0.6s ease-out forwards;
        }
      `}</style>
    </div>
  );
};

export default Cart;