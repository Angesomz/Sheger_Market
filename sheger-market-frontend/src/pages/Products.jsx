// src/pages/Products.jsx
import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import useCart from '../hooks/useCart';
import useAuth from '../hooks/useAuth';
import { productService } from '../services/productService';

// Premium Particle Background for Products Page
const ProductParticleBackground = () => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    let animationFrameId;

    class ProductParticle {
      constructor() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.size = Math.random() * 3 + 1;
        this.speedX = Math.random() * 0.3 - 0.15;
        this.speedY = Math.random() * 0.3 - 0.15;
        this.color = `hsla(${Math.random() * 60 + 15}, 70%, 60%, ${Math.random() * 0.2 + 0.1})`;
        this.oscillation = Math.random() * Math.PI * 2;
        this.oscillationSpeed = Math.random() * 0.02 + 0.01;
      }

      update() {
        this.oscillation += this.oscillationSpeed;
        this.x += this.speedX + Math.sin(this.oscillation) * 0.3;
        this.y += this.speedY + Math.cos(this.oscillation) * 0.3;

        if (this.x > canvas.width + this.size) this.x = -this.size;
        else if (this.x < -this.size) this.x = canvas.width + this.size;
        if (this.y > canvas.height + this.size) this.y = -this.size;
        else if (this.y < -this.size) this.y = canvas.height + this.size;
      }

      draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.fill();
        ctx.shadowBlur = 10;
        ctx.shadowColor = this.color;
      }
    }

    const init = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      
      particles = [];
      for (let i = 0; i < 80; i++) {
        particles.push(new ProductParticle());
      }
    };

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      // Draw gradient background
      const gradient = ctx.createRadialGradient(
        canvas.width / 2, canvas.height / 2, 0,
        canvas.width / 2, canvas.height / 2, Math.max(canvas.width, canvas.height) / 2
      );
      gradient.addColorStop(0, 'rgba(15, 23, 42, 0.95)');
      gradient.addColorStop(0.3, 'rgba(30, 41, 59, 0.9)');
      gradient.addColorStop(1, 'rgba(15, 23, 42, 0.95)');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      particles.forEach(particle => {
        particle.update();
        particle.draw();
      });

      animationFrameId = requestAnimationFrame(animate);
    };

    let particles = [];
    init();
    animate();

    const handleResize = () => {
      init();
    };

    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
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

// Premium Product Card with Advanced Animations
const ProductCard = ({ product, onAddToCart, isAuthenticated }) => {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const cardRef = useRef(null);

  const handleAddToCart = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (!isAuthenticated) return;
    
    setIsAdding(true);
    await onAddToCart(product);
    setTimeout(() => setIsAdding(false), 1000);
  };

  const getStockLevel = () => {
    if (product.stock_quantity === 0) return 'out-of-stock';
    if (product.stock_quantity < 10) return 'low';
    if (product.stock_quantity < 25) return 'medium';
    return 'high';
  };

  const stockLevel = getStockLevel();
  const stockColors = {
    'high': 'from-green-400 to-emerald-400',
    'medium': 'from-yellow-400 to-orange-400',
    'low': 'from-orange-400 to-red-400',
    'out-of-stock': 'from-gray-400 to-gray-600'
  };

  return (
    <Link 
      to={`/product/${product.id}`}
      className="block group relative"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div 
        ref={cardRef}
        className="bg-white/10 backdrop-blur-2xl rounded-4xl border-2 border-white/20 overflow-hidden transition-all duration-700 hover:duration-300 group-hover:bg-white/15 group-hover:border-white/40 group-hover:transform group-hover:scale-105 group-hover:rotate-1 shadow-2xl relative"
      >
        {/* Advanced Shine Effect */}
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent transform -skew-x-12 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000 z-10"></div>
        
        {/* Premium Glow Effect */}
        <div className={`absolute inset-0 rounded-4xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 ${
          stockLevel === 'high' ? 'bg-green-500/10' :
          stockLevel === 'medium' ? 'bg-yellow-500/10' :
          stockLevel === 'low' ? 'bg-orange-500/10' :
          'bg-gray-500/10'
        }`}></div>

        {/* Image Container */}
        <div className="relative overflow-hidden">
          <div className="aspect-square bg-gradient-to-br from-white/5 to-white/10 flex items-center justify-center relative">
            {/* Loading Skeleton */}
            {!imageLoaded && (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="animate-spin rounded-full h-16 w-16 border-4 border-white/20 border-t-orange-400"></div>
              </div>
            )}
            
            {/* Product Image */}
            <img
              src={product.image || `https://picsum.photos/400/400?random=${product.id}`}
              alt={product.name}
              className={`w-full h-full object-cover transition-all duration-700 group-hover:scale-110 ${
                imageLoaded ? 'opacity-100' : 'opacity-0'
              }`}
              onLoad={() => setImageLoaded(true)}
              onError={(e) => {
                e.target.src = `https://picsum.photos/400/400?random=${product.id}`;
              }}
            />
          
            {/* Premium Badges */}
            <div className="absolute top-4 left-4 flex flex-col gap-2">
              {product.is_organic && (
                <div className="bg-gradient-to-r from-green-500 to-emerald-500 text-white px-3 py-2 rounded-2xl text-xs font-black shadow-2xl backdrop-blur-sm border border-white/20">
                  🌱 ORGANIC
                </div>
              )}
              {product.is_featured && (
                <div className="bg-gradient-to-r from-yellow-500 to-orange-500 text-white px-3 py-2 rounded-2xl text-xs font-black shadow-2xl backdrop-blur-sm border border-white/20">
                  ⭐ FEATURED
                </div>
              )}
            </div>
          
            {/* Rating Badge */}
            <div className="absolute top-4 right-4 bg-black/60 backdrop-blur-xl text-white px-3 py-2 rounded-2xl text-sm font-black flex items-center gap-1 border border-white/20 shadow-2xl">
              ⭐ {product.rating || '4.5'}
            </div>
          
            {/* Stock Level Indicator */}
            <div className={`absolute bottom-4 left-4 bg-gradient-to-r ${stockColors[stockLevel]} text-white px-3 py-1 rounded-2xl text-xs font-bold shadow-lg backdrop-blur-sm border border-white/20`}>
              {stockLevel === 'out-of-stock' ? '❌ SOLD OUT' :
               stockLevel === 'low' ? '🔥 LOW STOCK' :
               stockLevel === 'medium' ? '📦 IN STOCK' : '💎 PLENTIFUL'}
            </div>
          
            {/* Hover Overlay with Quick Actions */}
            <div className={`absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-all duration-500 flex items-end justify-center pb-8`}>
              <div className="flex gap-3 transform translate-y-4 group-hover:translate-y-0 transition-transform duration-500">
                <button
                  onClick={handleAddToCart}
                  disabled={!isAuthenticated || product.stock_quantity === 0}
                  className={`bg-gradient-to-r from-orange-500 to-pink-500 text-white px-6 py-3 rounded-2xl font-black text-sm shadow-2xl hover:from-orange-600 hover:to-pink-600 transition-all duration-300 transform hover:scale-110 disabled:opacity-30 disabled:cursor-not-allowed ${
                    isAdding ? 'animate-pulse' : ''
                  }`}
                >
                  {isAdding ? '🎉 ADDED!' : '🛒 QUICK ADD'}
                </button>
                <button className="bg-white/20 backdrop-blur-xl text-white px-4 py-3 rounded-2xl font-bold text-sm border border-white/30 hover:bg-white/30 transition-all duration-300 transform hover:scale-110">
                  👁️ PREVIEW
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Product Info */}
        <div className="p-6 relative z-20">
          {/* Category and Farmer */}
          <div className="flex items-center justify-between mb-3">
            <span className="text-white/60 text-sm font-semibold bg-white/10 backdrop-blur-sm px-3 py-1 rounded-2xl">
              {product.category}
            </span>
            <span className="text-white/40 text-xs">By {product.farmer}</span>
          </div>
          
          {/* Product Name */}
          <h3 className="text-xl font-black text-white mb-3 line-clamp-2 group-hover:text-orange-300 transition-colors duration-300 leading-tight min-h-[3rem]">
            {product.name}
          </h3>
          
          {/* Description */}
          <p className="text-white/70 text-sm mb-4 line-clamp-2 leading-relaxed min-h-[2.5rem]">
            {product.description}
          </p>
          
          {/* Price and Action */}
          <div className="flex items-center justify-between">
            <div>
              <div className="text-2xl font-black bg-gradient-to-r from-orange-400 to-pink-400 bg-clip-text text-transparent">
                ${product.price}
              </div>
              <div className="text-white/60 text-sm">{product.unit}</div>
            </div>
            
            <button
              onClick={handleAddToCart}
              disabled={!isAuthenticated || product.stock_quantity === 0}
              className="w-12 h-12 bg-gradient-to-r from-orange-500 to-pink-500 rounded-2xl flex items-center justify-center text-white text-xl hover:from-orange-600 hover:to-pink-600 transition-all duration-300 disabled:opacity-30 disabled:cursor-not-allowed group/btn shadow-lg transform hover:scale-110"
              title={!isAuthenticated ? "Please login to add to cart" : product.stock_quantity === 0 ? "Out of stock" : "Add to cart"}
            >
              <span className={`group-hover/btn:scale-110 transition-transform duration-300 ${
                isAdding ? 'animate-bounce' : ''
              }`}>
                {isAdding ? '✓' : '+'}
              </span>
            </button>
          </div>
          
          {/* Advanced Stock Indicator */}
          <div className="mt-4">
            <div className="flex justify-between text-white/60 text-sm mb-2">
              <span>Stock Level</span>
              <span className={stockLevel === 'low' ? 'text-orange-300' : stockLevel === 'high' ? 'text-green-300' : 'text-white'}>
                {product.stock_quantity} units
              </span>
            </div>
            <div className="w-full bg-white/20 rounded-full h-2 overflow-hidden">
              <div 
                className={`h-2 rounded-full transition-all duration-1000 bg-gradient-to-r ${stockColors[stockLevel]}`}
                style={{ 
                  width: `${Math.min(100, (product.stock_quantity / 100) * 100)}%` 
                }}
              ></div>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-3 gap-2 mt-4 pt-4 border-t border-white/10">
            <div className="text-center">
              <div className="text-white/60 text-xs">🔥</div>
              <div className="text-white text-xs font-semibold">{Math.floor(Math.random() * 50) + 10}</div>
            </div>
            <div className="text-center">
              <div className="text-white/60 text-xs">👁️</div>
              <div className="text-white text-xs font-semibold">{Math.floor(Math.random() * 200) + 50}</div>
            </div>
            <div className="text-center">
              <div className="text-white/60 text-xs">💝</div>
              <div className="text-white text-xs font-semibold">{Math.floor(Math.random() * 30) + 5}</div>
            </div>
          </div>
        </div>

        {/* Floating Animation Elements */}
        {isHovered && (
          <>
            <div className="absolute -top-2 -right-2 w-4 h-4 bg-orange-400 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-500 animate-ping"></div>
            <div className="absolute -bottom-2 -left-2 w-3 h-3 bg-pink-400 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-500 animate-ping delay-300"></div>
          </>
        )}
      </div>
    </Link>
  );
};

// Premium Filter Section with Advanced Features
const FilterSection = ({ filters, onFilterChange, categories }) => {
  const [isOpen, setIsOpen] = useState(true);

  return (
    <div className="bg-white/10 backdrop-blur-2xl rounded-4xl border-2 border-white/20 p-6 sticky top-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-black text-white flex items-center gap-3">
          <span className="text-2xl">🔮</span>
          SMART FILTERS
        </h3>
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="text-white/70 hover:text-white transition-all duration-300 transform hover:scale-110"
        >
          {isOpen ? '▲' : '▼'}
        </button>
      </div>

      {isOpen && (
        <div className="space-y-6 animate-fadeIn">
          {/* Search Within Results */}
          <div>
            <h4 className="text-white font-semibold mb-3 flex items-center gap-2">
              <span>🔍</span>
              Quick Search
            </h4>
            <input
              type="text"
              placeholder="Search in results..."
              className="w-full bg-white/5 border border-white/20 rounded-2xl px-4 py-3 text-white placeholder-white/40 outline-none focus:border-orange-400 transition-colors duration-300"
            />
          </div>

          {/* Category Filter */}
          <div>
            <h4 className="text-white font-semibold mb-3 flex items-center gap-2">
              <span>📁</span>
              Categories
            </h4>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {categories.map(category => (
                <button
                  key={category.id}
                  onClick={() => onFilterChange('category', category.name)}
                  className={`w-full text-left px-4 py-3 rounded-2xl text-sm font-semibold transition-all duration-300 flex items-center gap-3 ${
                    filters.category === category.name
                      ? 'bg-gradient-to-r from-orange-500 to-pink-500 text-white shadow-lg'
                      : 'bg-white/5 text-white/70 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <span className="text-lg">{category.icon}</span>
                  {category.name}
                  <span className="ml-auto text-xs opacity-60">({category.count})</span>
                </button>
              ))}
            </div>
          </div>

          {/* Price Range */}
          <div>
            <h4 className="text-white font-semibold mb-3 flex items-center gap-2">
              <span>💰</span>
              Price Range
            </h4>
            <div className="space-y-4">
              <input
                type="range"
                min="0"
                max="100"
                value={filters.maxPrice}
                onChange={(e) => onFilterChange('maxPrice', e.target.value)}
                className="w-full accent-orange-500"
              />
              <div className="flex justify-between text-white/70 text-sm">
                <span>$0</span>
                <span className="text-orange-300 font-bold">${filters.maxPrice}</span>
                <span>$100+</span>
              </div>
            </div>
          </div>

          {/* Advanced Filters */}
          <div className="space-y-3">
            <h4 className="text-white font-semibold flex items-center gap-2">
              <span>⚡</span>
              Advanced Filters
            </h4>
            
            <label className="flex items-center gap-3 text-white/70 hover:text-white transition-colors duration-300 cursor-pointer p-2 rounded-2xl hover:bg-white/5">
              <input
                type="checkbox"
                checked={filters.organicOnly}
                onChange={(e) => onFilterChange('organicOnly', e.target.checked)}
                className="w-4 h-4 accent-green-500"
              />
              <span className="flex items-center gap-2">
                🌱 Organic Only
              </span>
            </label>

            <label className="flex items-center gap-3 text-white/70 hover:text-white transition-colors duration-300 cursor-pointer p-2 rounded-2xl hover:bg-white/5">
              <input
                type="checkbox"
                checked={filters.inStock}
                onChange={(e) => onFilterChange('inStock', e.target.checked)}
                className="w-4 h-4 accent-blue-500"
              />
              <span className="flex items-center gap-2">
                📦 In Stock Only
              </span>
            </label>

            <label className="flex items-center gap-3 text-white/70 hover:text-white transition-colors duration-300 cursor-pointer p-2 rounded-2xl hover:bg-white/5">
              <input
                type="checkbox"
                checked={filters.featuredOnly}
                onChange={(e) => onFilterChange('featuredOnly', e.target.checked)}
                className="w-4 h-4 accent-yellow-500"
              />
              <span className="flex items-center gap-2">
                ⭐ Featured Items
              </span>
            </label>
          </div>

          {/* Rating Filter */}
          <div>
            <h4 className="text-white font-semibold mb-3 flex items-center gap-2">
              <span>⭐</span>
              Minimum Rating
            </h4>
            <select
              value={filters.minRating}
              onChange={(e) => onFilterChange('minRating', e.target.value)}
              className="w-full bg-white/5 border border-white/20 rounded-2xl px-4 py-3 text-white outline-none focus:border-orange-400 transition-colors duration-300"
            >
              <option value="0">Any Rating</option>
              <option value="4">⭐ 4.0+ Stars</option>
              <option value="4.5">⭐ 4.5+ Stars</option>
              <option value="5">⭐ 5.0 Stars</option>
            </select>
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-2 gap-3 pt-4 border-t border-white/10">
            <button
              onClick={() => onFilterChange('clear')}
              className="border-2 border-white/30 text-white py-3 rounded-2xl font-semibold hover:bg-white hover:text-gray-900 transition-all duration-300 flex items-center justify-center gap-2"
            >
              🗑️ Clear
            </button>
            <button
              onClick={() => setIsOpen(false)}
              className="bg-gradient-to-r from-orange-500 to-pink-500 text-white py-3 rounded-2xl font-semibold hover:from-orange-600 hover:to-pink-600 transition-all duration-300 flex items-center justify-center gap-2"
            >
              💫 Apply
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

// Premium Search Component
const SearchBar = ({ searchTerm, onSearchChange, resultsCount, totalProducts }) => {
  return (
    <div className="relative group">
      <div className="relative bg-white/10 backdrop-blur-2xl rounded-3xl border-2 border-white/20 focus-within:border-orange-400 transition-all duration-500 overflow-hidden">
        <input
          type="text"
          placeholder="🔮 Search premium products... (try 'organic', 'featured', or product names)"
          value={searchTerm}
          onChange={(e) => onSearchChange(e.target.value)}
          className="w-full bg-transparent text-white px-6 py-5 text-lg outline-none placeholder-white/50"
        />
        <div className="absolute right-4 top-1/2 transform -translate-y-1/2">
          <div className="text-white/70 text-sm bg-white/10 backdrop-blur-sm px-3 py-1 rounded-2xl border border-white/20">
            {resultsCount} of {totalProducts}
          </div>
        </div>
      </div>
      
      {/* Search Suggestions */}
      {searchTerm && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-white/10 backdrop-blur-2xl rounded-2xl border border-white/20 p-4 animate-fadeIn z-50">
          <div className="text-white/70 text-sm mb-2">Quick filters:</div>
          <div className="flex flex-wrap gap-2">
            {['organic', 'featured', 'vegetables', 'fruits', 'dairy'].map(tag => (
              <button
                key={tag}
                onClick={() => onSearchChange(tag)}
                className="bg-white/5 hover:bg-white/10 text-white/70 hover:text-white px-3 py-1 rounded-xl text-sm transition-all duration-300"
              >
                {tag}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

// Premium Loading Skeleton
const ProductSkeleton = () => (
  <div className="bg-white/10 backdrop-blur-xl rounded-4xl border-2 border-white/20 overflow-hidden animate-pulse">
    <div className="aspect-square bg-gradient-to-br from-white/5 to-white/10 relative">
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-white/20 border-t-orange-400"></div>
      </div>
    </div>
    <div className="p-6 space-y-4">
      <div className="h-4 bg-white/10 rounded-2xl w-3/4"></div>
      <div className="h-3 bg-white/10 rounded-2xl w-full"></div>
      <div className="h-3 bg-white/10 rounded-2xl w-2/3"></div>
      <div className="flex justify-between items-center">
        <div className="h-6 bg-white/10 rounded-2xl w-16"></div>
        <div className="h-10 bg-white/10 rounded-2xl w-10"></div>
      </div>
    </div>
  </div>
);

// Premium Error State
const ErrorState = ({ error, onRetry }) => (
  <div className="min-h-screen flex items-center justify-center px-4">
    <div className="bg-white/10 backdrop-blur-2xl rounded-4xl p-12 border-2 border-white/20 text-center max-w-2xl mx-auto">
      <div className="text-8xl mb-6">😔</div>
      <h2 className="text-4xl font-black text-white mb-4">Premium Experience Interrupted</h2>
      <p className="text-white/70 text-lg mb-8 leading-relaxed">{error}</p>
      <button
        onClick={onRetry}
        className="bg-gradient-to-r from-orange-500 to-pink-500 text-white px-8 py-4 rounded-2xl font-black text-lg shadow-2xl hover:from-orange-600 hover:to-pink-600 transition-all duration-300 transform hover:scale-105"
      >
        🔄 Retry Premium Load
      </button>
    </div>
  </div>
);

// Premium Empty State
const EmptyState = ({ searchTerm, onClearSearch }) => (
  <div className="text-center py-20 px-4">
    <div className="text-9xl mb-6">🔍</div>
    <h3 className="text-3xl font-black text-white mb-4">No Premium Products Found</h3>
    <p className="text-white/70 text-lg mb-8 max-w-md mx-auto leading-relaxed">
      {searchTerm 
        ? `No elite products found for "${searchTerm}". Try adjusting your search terms or explore our premium categories.`
        : 'Our premium collection is currently being curated. Check back soon for exclusive products.'
      }
    </p>
    {searchTerm && (
      <button
        onClick={onClearSearch}
        className="bg-gradient-to-r from-orange-500 to-pink-500 text-white px-8 py-4 rounded-2xl font-black hover:from-orange-600 hover:to-pink-600 transition-all duration-300 transform hover:scale-105"
      >
        🗑️ Clear Search & Show All
      </button>
    )}
  </div>
);

// Main Products Component
const Products = () => {
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [categories, setCategories] = useState([]);
  const [sortBy, setSortBy] = useState('name');
  const [viewMode, setViewMode] = useState('grid');
  
  const { addToCart } = useCart();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [filters, setFilters] = useState({
    category: '',
    maxPrice: 100,
    organicOnly: false,
    inStock: true,
    featuredOnly: false,
    minRating: 0
  });

  // Ultimate Sample Products Data
  const sampleProducts = [
    {
      id: 1,
      name: "Organic Avocado Premium Pack",
      description: "Fresh organic avocados from the highlands of Ethiopia. Rich in nutrients and perfect for your healthy lifestyle.",
      price: 12.99,
      category: "Fruits",
      farmer: "Green Valley Farms",
      image: "https://picsum.photos/400/400?random=1",
      stock_quantity: 45,
      is_organic: true,
      is_featured: true,
      rating: 4.8,
      unit: "pack of 4"
    },
    {
      id: 2,
      name: "Artisanal Honey Jar",
      description: "Pure, raw honey collected from the highlands. Natural sweetener with amazing health benefits.",
      price: 18.50,
      category: "Pantry",
      farmer: "Mountain Bee Co.",
      image: "https://picsum.photos/400/400?random=2",
      stock_quantity: 23,
      is_organic: true,
      is_featured: false,
      rating: 4.9,
      unit: "500g jar"
    },
    {
      id: 3,
      name: "Fresh Organic Tomatoes",
      description: "Vine-ripened organic tomatoes, perfect for salads, sauces, and cooking.",
      price: 6.75,
      category: "Vegetables",
      farmer: "Sunrise Organics",
      image: "https://picsum.photos/400/400?random=3",
      stock_quantity: 89,
      is_organic: true,
      is_featured: true,
      rating: 4.6,
      unit: "kg"
    },
    {
      id: 4,
      name: "Premium Coffee Beans",
      description: "Ethiopian Yirgacheffe specialty coffee beans. Floral notes with citrus undertones.",
      price: 24.99,
      category: "Beverages",
      farmer: "Highland Coffee Co.",
      image: "https://picsum.photos/400/400?random=4",
      stock_quantity: 34,
      is_organic: false,
      is_featured: true,
      rating: 4.9,
      unit: "250g bag"
    },
    {
      id: 5,
      name: "Organic Free-Range Eggs",
      description: "Fresh eggs from free-range chickens. Rich in omega-3 and essential nutrients.",
      price: 8.99,
      category: "Dairy & Eggs",
      farmer: "Happy Hens Farm",
      image: "https://picsum.photos/400/400?random=5",
      stock_quantity: 12,
      is_organic: true,
      is_featured: false,
      rating: 4.7,
      unit: "dozen"
    },
    {
      id: 6,
      name: "Fresh Basil Leaves",
      description: "Aromatic organic basil leaves, perfect for pesto and Italian dishes.",
      price: 4.50,
      category: "Herbs",
      farmer: "Herb Garden Co.",
      image: "https://picsum.photos/400/400?random=6",
      stock_quantity: 67,
      is_organic: true,
      is_featured: false,
      rating: 4.5,
      unit: "bunch"
    },
    {
      id: 7,
      name: "Artisanal Cheese Selection",
      description: "Handcrafted cheese variety pack featuring local Ethiopian cheeses.",
      price: 32.99,
      category: "Dairy & Eggs",
      farmer: "Cheese Masters",
      image: "https://picsum.photos/400/400?random=7",
      stock_quantity: 8,
      is_organic: false,
      is_featured: true,
      rating: 4.8,
      unit: "selection box"
    },
    {
      id: 8,
      name: "Organic Quinoa Pack",
      description: "Premium organic quinoa, high in protein and essential amino acids.",
      price: 14.25,
      category: "Grains",
      farmer: "Ancient Grains Ltd",
      image: "https://picsum.photos/400/400?random=8",
      stock_quantity: 56,
      is_organic: true,
      is_featured: false,
      rating: 4.6,
      unit: "1kg bag"
    },
    {
      id: 9,
      name: "Fresh Strawberries",
      description: "Sweet and juicy organic strawberries, perfect for desserts and smoothies.",
      price: 9.99,
      category: "Fruits",
      farmer: "Berry Bliss Farms",
      image: "https://picsum.photos/400/400?random=9",
      stock_quantity: 23,
      is_organic: true,
      is_featured: true,
      rating: 4.7,
      unit: "500g box"
    },
    {
      id: 10,
      name: "Extra Virgin Olive Oil",
      description: "Cold-pressed extra virgin olive oil from Mediterranean olives.",
      price: 22.50,
      category: "Pantry",
      farmer: "Olive Grove Co.",
      image: "https://picsum.photos/400/400?random=10",
      stock_quantity: 41,
      is_organic: true,
      is_featured: false,
      rating: 4.9,
      unit: "500ml bottle"
    },
    {
      id: 11,
      name: "Organic Baby Spinach",
      description: "Tender organic baby spinach leaves, packed with iron and vitamins.",
      price: 5.99,
      category: "Vegetables",
      farmer: "Green Leaf Organics",
      image: "https://picsum.photos/400/400?random=11",
      stock_quantity: 78,
      is_organic: true,
      is_featured: false,
      rating: 4.4,
      unit: "200g bag"
    },
    {
      id: 12,
      name: "Artisanal Sourdough Bread",
      description: "Handcrafted sourdough bread using traditional fermentation methods.",
      price: 7.50,
      category: "Bakery",
      farmer: "Bread Masters",
      image: "https://picsum.photos/400/400?random=12",
      stock_quantity: 15,
      is_organic: false,
      is_featured: true,
      rating: 4.8,
      unit: "loaf"
    },
    {
      id: 13,
      name: "Wild Caught Salmon Fillet",
      description: "Premium wild-caught salmon, rich in omega-3 and perfect for gourmet meals.",
      price: 29.99,
      category: "Seafood",
      farmer: "Ocean Harvest",
      image: "https://picsum.photos/400/400?random=13",
      stock_quantity: 6,
      is_organic: false,
      is_featured: true,
      rating: 4.9,
      unit: "300g fillet"
    },
    {
      id: 14,
      name: "Organic Blueberries",
      description: "Fresh organic blueberries packed with antioxidants and natural sweetness.",
      price: 8.75,
      category: "Fruits",
      farmer: "Berry Paradise",
      image: "https://picsum.photos/400/400?random=14",
      stock_quantity: 34,
      is_organic: true,
      is_featured: false,
      rating: 4.6,
      unit: "250g box"
    },
    {
      id: 15,
      name: "Gourmet Mushroom Mix",
      description: "Exotic mushroom variety including shiitake, oyster, and cremini mushrooms.",
      price: 12.25,
      category: "Vegetables",
      farmer: "Fungi Masters",
      image: "https://picsum.photos/400/400?random=15",
      stock_quantity: 19,
      is_organic: true,
      is_featured: true,
      rating: 4.7,
      unit: "400g pack"
    }
  ];

  const sampleCategories = [
    { id: 1, name: "Fruits", icon: "🍎", count: 45 },
    { id: 2, name: "Vegetables", icon: "🥦", count: 67 },
    { id: 3, name: "Dairy & Eggs", icon: "🥚", count: 23 },
    { id: 4, name: "Pantry", icon: "🫙", count: 34 },
    { id: 5, name: "Beverages", icon: "☕", count: 28 },
    { id: 6, name: "Herbs", icon: "🌿", count: 15 },
    { id: 7, name: "Grains", icon: "🌾", count: 19 },
    { id: 8, name: "Bakery", icon: "🥖", count: 12 },
    { id: 9, name: "Seafood", icon: "🐟", count: 8 },
    { id: 10, name: "Meat", icon: "🥩", count: 14 }
  ];

  useEffect(() => {
    loadProducts();
    loadCategories();
  }, []);

  useEffect(() => {
    filterAndSortProducts();
  }, [products, filters, searchTerm, sortBy]);

  const loadProducts = async () => {
    try {
      setLoading(true);
      // Try to load from API first, fallback to sample data
      try {
        const data = await productService.getProducts();
        setProducts(Array.isArray(data) ? data : sampleProducts);
      } catch (apiError) {
        console.log('Using ultimate sample products data');
        setProducts(sampleProducts);
      }
    } catch (error) {
      setError('Failed to load premium products. Please try again later.');
      console.error('Error loading products:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadCategories = async () => {
    try {
      const data = await productService.getCategories();
      setCategories(Array.isArray(data) ? data : sampleCategories);
    } catch (error) {
      console.log('Using sample categories data');
      setCategories(sampleCategories);
    }
  };

  const filterAndSortProducts = () => {
    let filtered = [...products];

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(product =>
        product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.farmer.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Category filter
    if (filters.category) {
      filtered = filtered.filter(product => 
        product.category === filters.category
      );
    }

    // Price filter
    filtered = filtered.filter(product => 
      product.price <= filters.maxPrice
    );

    // Organic filter
    if (filters.organicOnly) {
      filtered = filtered.filter(product => product.is_organic);
    }

    // Featured filter
    if (filters.featuredOnly) {
      filtered = filtered.filter(product => product.is_featured);
    }

    // Stock filter
    if (filters.inStock) {
      filtered = filtered.filter(product => product.stock_quantity > 0);
    }

    // Rating filter
    if (filters.minRating > 0) {
      filtered = filtered.filter(product => (product.rating || 0) >= filters.minRating);
    }

    // Sort products
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'price-low':
          return a.price - b.price;
        case 'price-high':
          return b.price - a.price;
        case 'rating':
          return (b.rating || 0) - (a.rating || 0);
        case 'stock':
          return b.stock_quantity - a.stock_quantity;
        case 'name':
        default:
          return a.name.localeCompare(b.name);
      }
    });

    setFilteredProducts(filtered);
  };

  const handleFilterChange = (filterType, value) => {
    if (filterType === 'clear') {
      setFilters({
        category: '',
        maxPrice: 100,
        organicOnly: false,
        inStock: true,
        featuredOnly: false,
        minRating: 0
      });
      setSearchTerm('');
    } else {
      setFilters(prev => ({
        ...prev,
        [filterType]: value
      }));
    }
  };

  const handleAddToCart = async (product) => {
    if (!isAuthenticated) {
      alert('🔐 Please login to add items to your premium cart');
      navigate('/login');
      return;
    }
    
    try {
      await addToCart(product);
      
      // Show premium success feedback
      const event = new CustomEvent('showToast', {
        detail: {
          message: `🎉 ${product.name} added to your premium cart!`,
          type: 'success',
          duration: 3000
        }
      });
      window.dispatchEvent(event);
    } catch (error) {
      const event = new CustomEvent('showToast', {
        detail: {
          message: '❌ Failed to add item to cart',
          type: 'error',
          duration: 3000
        }
      });
      window.dispatchEvent(event);
    }
  };

  const handleRetry = () => {
    setError('');
    loadProducts();
  };

  const handleClearSearch = () => {
    setSearchTerm('');
  };

  if (error) {
    return <ErrorState error={error} onRetry={handleRetry} />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-purple-900 to-indigo-900 relative overflow-hidden">
      {/* Animated Background */}
      <ProductParticleBackground />
      
      <div className="relative z-10 py-12">
        <div className="container mx-auto px-4">
          {/* Premium Header Section */}
          <div className="text-center mb-16">
            <div className="inline-block bg-gradient-to-r from-orange-500 to-pink-500 text-white px-6 py-2 rounded-2xl text-sm font-black mb-4 shadow-2xl">
              ✨ PREMIUM COLLECTION
            </div>
            <h1 className="text-6xl lg:text-7xl font-black text-white mb-6 drop-shadow-2xl">
              ULTIMATE <span className="bg-gradient-to-r from-orange-400 to-pink-400 bg-clip-text text-transparent">PRODUCTS</span>
            </h1>
            <p className="text-xl text-white/70 max-w-3xl mx-auto leading-relaxed">
              Discover our exclusive collection of premium products, carefully curated for the elite shopper. Experience luxury in every detail.
            </p>
          </div>

          {/* Advanced Controls Section */}
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 mb-12">
            {/* Premium Search Bar */}
            <div className="lg:col-span-2">
              <SearchBar 
                searchTerm={searchTerm}
                onSearchChange={setSearchTerm}
                resultsCount={filteredProducts.length}
                totalProducts={products.length}
              />
            </div>

            {/* Premium Sort and View Controls */}
            <div className="flex gap-4 lg:col-span-2">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="flex-1 bg-white/10 backdrop-blur-2xl border-2 border-white/20 text-white rounded-2xl px-4 py-4 outline-none focus:border-orange-400 transition-colors duration-300 font-semibold"
              >
                <option value="name">📝 Sort by Name</option>
                <option value="price-low">💰 Price: Low to High</option>
                <option value="price-high">💎 Price: High to Low</option>
                <option value="rating">⭐ Highest Rated</option>
                <option value="stock">📦 Stock Level</option>
              </select>

              {/* Premium View Toggle */}
              <div className="flex bg-white/10 backdrop-blur-2xl rounded-2xl border-2 border-white/20 p-1">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-3 rounded-2xl transition-all duration-300 text-lg ${
                    viewMode === 'grid' 
                      ? 'bg-gradient-to-r from-orange-500 to-pink-500 text-white shadow-lg' 
                      : 'text-white/70 hover:text-white hover:bg-white/5'
                  }`}
                  title="Grid View"
                >
                  ▦
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-3 rounded-2xl transition-all duration-300 text-lg ${
                    viewMode === 'list' 
                      ? 'bg-gradient-to-r from-orange-500 to-pink-500 text-white shadow-lg' 
                      : 'text-white/70 hover:text-white hover:bg-white/5'
                  }`}
                  title="List View"
                >
                  ☰
                </button>
              </div>
            </div>
          </div>

          {/* Main Content Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            {/* Premium Filters Sidebar */}
            <div className="lg:col-span-1">
              <FilterSection 
                filters={filters}
                onFilterChange={handleFilterChange}
                categories={categories}
              />

              {/* Premium Quick Stats */}
              <div className="bg-white/10 backdrop-blur-2xl rounded-4xl border-2 border-white/20 p-6 mt-6">
                <h4 className="text-white font-black mb-4 flex items-center gap-2 text-lg">
                  <span>📊</span>
                  ELITE STATS
                </h4>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-white/70">Total Products</span>
                    <span className="text-white font-black text-lg">{products.length}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-white/70">Showing</span>
                    <span className="text-orange-300 font-black text-lg">{filteredProducts.length}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-white/70">Organic Items</span>
                    <span className="text-green-300 font-black">
                      {products.filter(p => p.is_organic).length}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-white/70">Featured</span>
                    <span className="text-yellow-300 font-black">
                      {products.filter(p => p.is_featured).length}
                    </span>
                  </div>
                  <div className="pt-4 border-t border-white/10">
                    <div className="text-center text-white/50 text-sm">
                      💎 Premium Collection
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Premium Products Grid */}
            <div className="lg:col-span-3">
              {loading ? (
                <div className={`grid gap-6 ${
                  viewMode === 'grid' 
                    ? 'grid-cols-1 md:grid-cols-2 xl:grid-cols-3' 
                    : 'grid-cols-1'
                }`}>
                  {[...Array(9)].map((_, index) => (
                    <ProductSkeleton key={index} />
                  ))}
                </div>
              ) : filteredProducts.length === 0 ? (
                <EmptyState 
                  searchTerm={searchTerm}
                  onClearSearch={handleClearSearch}
                />
              ) : (
                <>
                  {/* Premium Results Header */}
                  <div className="flex items-center justify-between mb-8 p-4 bg-white/5 backdrop-blur-xl rounded-3xl border border-white/10">
                    <div className="text-white/70">
                      Showing <span className="text-orange-300 font-black">{filteredProducts.length}</span> of{' '}
                      <span className="text-white font-black">{products.length}</span> elite products
                    </div>
                    <div className="flex items-center gap-2 text-white/50 text-sm">
                      <span>⚡</span>
                      <span>Premium Experience</span>
                    </div>
                  </div>

                  {/* Ultimate Products Grid */}
                  <div className={`grid gap-6 ${
                    viewMode === 'grid' 
                      ? 'grid-cols-1 md:grid-cols-2 xl:grid-cols-3' 
                      : 'grid-cols-1'
                  }`}>
                    {filteredProducts.map((product) => (
                      <ProductCard
                        key={product.id}
                        product={product}
                        onAddToCart={handleAddToCart}
                        isAuthenticated={isAuthenticated}
                      />
                    ))}
                  </div>

                  {/* Premium Load More */}
                  {filteredProducts.length > 0 && (
                    <div className="text-center mt-12">
                      <button className="bg-gradient-to-r from-orange-500 to-pink-500 text-white px-8 py-4 rounded-2xl font-black text-lg shadow-2xl hover:from-orange-600 hover:to-pink-600 transition-all duration-300 transform hover:scale-105">
                        🔮 Load More Elite Products
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>

          {/* Ultimate Features Banner */}
          {!loading && filteredProducts.length > 0 && (
            <div className="mt-20 bg-gradient-to-r from-orange-500/20 via-pink-500/20 to-purple-500/20 backdrop-blur-2xl rounded-4xl border-2 border-orange-400/30 p-12 text-center relative overflow-hidden">
              {/* Animated background elements */}
              <div className="absolute top-0 left-0 w-20 h-20 bg-orange-400/10 rounded-full blur-xl animate-pulse"></div>
              <div className="absolute bottom-0 right-0 w-32 h-32 bg-pink-400/10 rounded-full blur-xl animate-pulse delay-1000"></div>
              
              <h3 className="text-3xl font-black text-white mb-6">✨ Why Shop With Us?</h3>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-8 text-white/80">
                <div className="text-center">
                  <div className="text-4xl mb-3">🚀</div>
                  <div className="font-black text-lg mb-2">Fast Delivery</div>
                  <div className="text-sm">Same-day elite service</div>
                </div>
                <div className="text-center">
                  <div className="text-4xl mb-3">🛡️</div>
                  <div className="font-black text-lg mb-2">Quality Guarantee</div>
                  <div className="text-sm">Premium quality assured</div>
                </div>
                <div className="text-center">
                  <div className="text-4xl mb-3">↩️</div>
                  <div className="font-black text-lg mb-2">Easy Returns</div>
                  <div className="text-sm">30-day premium return</div>
                </div>
                <div className="text-center">
                  <div className="text-4xl mb-3">💎</div>
                  <div className="font-black text-lg mb-2">Elite Support</div>
                  <div className="text-sm">24/7 premium assistance</div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Add custom CSS for animations */}
      <style jsx>{`
        @keyframes fadeIn {
          from { 
            opacity: 0; 
            transform: translateY(30px) scale(0.95); 
          }
          to { 
            opacity: 1; 
            transform: translateY(0) scale(1); 
          }
        }
        .animate-fadeIn {
          animation: fadeIn 0.6s ease-out;
        }
        .line-clamp-2 {
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
        
        /* Custom scrollbar for webkit browsers */
        .overflow-y-auto::-webkit-scrollbar {
          width: 6px;
        }
        .overflow-y-auto::-webkit-scrollbar-track {
          background: rgba(255, 255, 255, 0.1);
          border-radius: 10px;
        }
        .overflow-y-auto::-webkit-scrollbar-thumb {
          background: linear-gradient(to bottom, #f97316, #ec4899);
          border-radius: 10px;
        }
      `}</style>
    </div>
  );
};

export default Products;