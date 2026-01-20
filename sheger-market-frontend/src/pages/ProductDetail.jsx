// src/pages/ProductDetail.jsx
import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import useCart from '../hooks/useCart';
import useAuth from '../hooks/useAuth';
import { productService } from '../services/productService';

// Premium Image Gallery
const ImageGallery = ({ images, productName }) => {
  const [selectedImage, setSelectedImage] = useState(0);

  return (
    <div className="space-y-4">
      {/* Main Image */}
      <div className="relative bg-white/10 backdrop-blur-xl rounded-3xl border border-white/20 p-8 aspect-square flex items-center justify-center group overflow-hidden">
        <img
          src={images[selectedImage]}
          alt={productName}
          className="w-full h-full object-contain transition-transform duration-500 group-hover:scale-110"
        />
        {/* Shine Effect */}
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent transform -skew-x-12 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000"></div>
      </div>
      
      {/* Thumbnails */}
      <div className="grid grid-cols-4 gap-4">
        {images.map((image, index) => (
          <button
            key={index}
            onClick={() => setSelectedImage(index)}
            className={`relative bg-white/10 backdrop-blur-xl rounded-2xl border-2 aspect-square flex items-center justify-center transition-all duration-300 overflow-hidden group ${
              selectedImage === index 
                ? 'border-orange-400 scale-105' 
                : 'border-white/10 hover:border-white/30'
            }`}
          >
            <img
              src={image}
              alt={`${productName} view ${index + 1}`}
              className="w-full h-full object-contain group-hover:scale-110 transition-transform duration-300"
            />
          </button>
        ))}
      </div>
    </div>
  );
};

// Premium Quantity Selector
const QuantitySelector = ({ quantity, onQuantityChange, maxQuantity = 10 }) => {
  return (
    <div className="flex items-center gap-4 bg-white/10 backdrop-blur-xl rounded-2xl border border-white/20 p-4">
      <span className="text-white font-semibold">Quantity:</span>
      <div className="flex items-center gap-3">
        <button
          onClick={() => onQuantityChange(Math.max(1, quantity - 1))}
          className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center text-white text-xl font-bold hover:bg-orange-500 transition-all duration-300 disabled:opacity-30 disabled:cursor-not-allowed"
          disabled={quantity <= 1}
        >
          -
        </button>
        <span className="w-16 text-center text-2xl font-bold text-white">
          {quantity}
        </span>
        <button
          onClick={() => onQuantityChange(Math.min(maxQuantity, quantity + 1))}
          className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center text-white text-xl font-bold hover:bg-orange-500 transition-all duration-300 disabled:opacity-30 disabled:cursor-not-allowed"
          disabled={quantity >= maxQuantity}
        >
          +
        </button>
      </div>
    </div>
  );
};

// Premium Add to Cart Button
const AddToCartButton = ({ onClick, disabled, loading }) => {
  return (
    <button
      onClick={onClick}
      disabled={disabled || loading}
      className="w-full bg-gradient-to-r from-orange-500 to-pink-500 text-white py-6 rounded-2xl font-bold text-lg shadow-2xl hover:from-orange-600 hover:to-pink-600 transform hover:-translate-y-1 transition-all duration-500 disabled:opacity-50 disabled:transform-none relative overflow-hidden group"
    >
      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent transform -skew-x-12 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000"></div>
      <span className="relative z-10 flex items-center justify-center gap-3">
        {loading ? (
          <>
            <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
            ADDING TO CART...
          </>
        ) : (
          <>
            <span className="text-xl">🛒</span>
            ADD TO PREMIUM CART
          </>
        )}
      </span>
    </button>
  );
};

// Premium Product Feature
const ProductFeature = ({ icon, text }) => (
  <div className="flex items-center gap-3 bg-white/5 backdrop-blur-lg rounded-2xl p-4 border border-white/10 group hover:bg-white/10 transition-all duration-500">
    <div className="w-12 h-12 bg-gradient-to-r from-orange-500/20 to-pink-500/20 rounded-2xl flex items-center justify-center group-hover:from-orange-500/30 group-hover:to-pink-500/30 transition-all duration-500">
      <span className="text-xl text-orange-300">{icon}</span>
    </div>
    <span className="text-white font-semibold">{text}</span>
  </div>
);

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { isAuthenticated } = useAuth();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [addingToCart, setAddingToCart] = useState(false);
  const [activeTab, setActiveTab] = useState('description');

  useEffect(() => {
    const loadProduct = async () => {
      try {
        setLoading(true);
        const productData = await productService.getProduct(id);
        setProduct(productData);
      } catch (error) {
        setError('Failed to load product details');
        console.error('Error loading product:', error);
      } finally {
        setLoading(false);
      }
    };

    loadProduct();
  }, [id]);

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      alert('Please login to add items to your premium cart');
      navigate('/login');
      return;
    }

    setAddingToCart(true);
    try {
      // Add item to cart with selected quantity
      for (let i = 0; i < quantity; i++) {
        addToCart(product);
      }
      
      // Show success message
      setTimeout(() => {
        setAddingToCart(false);
        // You could show a toast notification here
        alert(`🎉 ${quantity} ${product.name} added to your premium cart!`);
      }, 1000);
    } catch (error) {
      setAddingToCart(false);
      alert('Failed to add item to cart. Please try again.');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-900 via-purple-900 to-indigo-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-white/30 border-t-orange-400 mx-auto mb-4"></div>
          <p className="text-white text-lg font-semibold">Loading Premium Product...</p>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-900 via-purple-900 to-indigo-900 flex items-center justify-center">
        <div className="text-center bg-white/10 backdrop-blur-xl rounded-3xl p-12 border border-white/20">
          <div className="text-6xl mb-6">😔</div>
          <h2 className="text-3xl font-black text-white mb-4">Product Not Found</h2>
          <p className="text-white/70 text-lg mb-8">{error || 'The product you are looking for does not exist.'}</p>
          <button
            onClick={() => navigate('/products')}
            className="bg-gradient-to-r from-orange-500 to-pink-500 text-white px-8 py-4 rounded-2xl font-bold text-lg shadow-2xl hover:from-orange-600 hover:to-pink-600 transition-all duration-300"
          >
            Browse Premium Products
          </button>
        </div>
      </div>
    );
  }

  // Mock product images
  const productImages = [
    product.image || '/api/placeholder/600/600',
    '/api/placeholder/600/600',
    '/api/placeholder/600/600',
    '/api/placeholder/600/600'
  ];

  // Mock product features
  const features = [
    { icon: "🚚", text: "Free Premium Delivery" },
    { icon: "🛡️", text: "1-Year Warranty" },
    { icon: "↩️", text: "30-Day Return Policy" },
    { icon: "💎", text: "Premium Quality Guaranteed" }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-purple-900 to-indigo-900 py-12">
      <div className="container mx-auto px-4">
        {/* Breadcrumb */}
        <nav className="mb-8">
          <div className="flex items-center gap-4 text-white/70 text-sm">
            <Link to="/" className="hover:text-white transition-colors duration-300">Home</Link>
            <span>›</span>
            <Link to="/products" className="hover:text-white transition-colors duration-300">Products</Link>
            <span>›</span>
            <span className="text-white font-semibold">{product.name}</span>
          </div>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-16">
          {/* Product Images */}
          <div>
            <ImageGallery images={productImages} productName={product.name} />
          </div>

          {/* Product Info */}
          <div className="space-y-8">
            {/* Product Header */}
            <div>
              <div className="flex items-center gap-3 mb-4">
                <div className="bg-gradient-to-r from-orange-500 to-pink-500 text-white px-4 py-2 rounded-2xl text-sm font-bold">
                  PREMIUM
                </div>
                <div className="bg-white/20 text-white px-3 py-1 rounded-2xl text-sm font-semibold">
                  {product.category}
                </div>
              </div>
              
              <h1 className="text-4xl lg:text-5xl font-black text-white mb-4 drop-shadow-2xl">
                {product.name}
              </h1>
              
              <div className="flex items-center gap-4 mb-6">
                <div className="flex items-center gap-1">
                  {'★'.repeat(5).split('').map((star, index) => (
                    <span key={index} className="text-yellow-300 text-xl">{star}</span>
                  ))}
                  <span className="text-white/70 ml-2">({product.reviews || 25})</span>
                </div>
              </div>

              <div className="text-4xl font-black bg-gradient-to-r from-orange-400 to-pink-400 bg-clip-text text-transparent mb-6">
                ${product.price}
              </div>
            </div>

            {/* Product Description */}
            <p className="text-white/80 text-lg leading-relaxed">
              {product.description}
            </p>

            {/* Features */}
            <div className="grid grid-cols-2 gap-4">
              {features.map((feature, index) => (
                <ProductFeature
                  key={index}
                  icon={feature.icon}
                  text={feature.text}
                />
              ))}
            </div>

            {/* Quantity and Add to Cart */}
            <div className="space-y-6">
              <QuantitySelector
                quantity={quantity}
                onQuantityChange={setQuantity}
                maxQuantity={product.stock_quantity}
              />

              <AddToCartButton
                onClick={handleAddToCart}
                disabled={!isAuthenticated}
                loading={addingToCart}
              />

              {!isAuthenticated && (
                <p className="text-orange-300 text-center text-sm">
                  🔐 Please login to add items to your premium cart
                </p>
              )}
            </div>

            {/* Additional Info */}
            <div className="grid grid-cols-3 gap-6 text-center">
              <div className="bg-white/5 backdrop-blur-lg rounded-2xl p-4 border border-white/10">
                <div className="text-2xl mb-2">🚚</div>
                <div className="text-white text-sm">Free Delivery</div>
              </div>
              <div className="bg-white/5 backdrop-blur-lg rounded-2xl p-4 border border-white/10">
                <div className="text-2xl mb-2">🛡️</div>
                <div className="text-white text-sm">Secure Payment</div>
              </div>
              <div className="bg-white/5 backdrop-blur-lg rounded-2xl p-4 border border-white/10">
                <div className="text-2xl mb-2">💎</div>
                <div className="text-white text-sm">Premium Quality</div>
              </div>
            </div>
          </div>
        </div>

        {/* Product Tabs */}
        <div className="bg-white/10 backdrop-blur-xl rounded-3xl border border-white/20 p-8">
          {/* Tab Headers */}
          <div className="flex gap-8 mb-8 border-b border-white/20 pb-4">
            {[
              { id: 'description', label: 'Product Description' },
              { id: 'specifications', label: 'Specifications' },
              { id: 'reviews', label: 'Customer Reviews' },
              { id: 'shipping', label: 'Shipping Info' }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`text-lg font-semibold transition-all duration-300 ${
                  activeTab === tab.id
                    ? 'text-orange-300 border-b-2 border-orange-300'
                    : 'text-white/70 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Tab Content */}
          <div className="text-white/80">
            {activeTab === 'description' && (
              <div className="space-y-4">
                <p className="text-lg leading-relaxed">{product.description}</p>
                <p className="text-lg leading-relaxed">
                  This premium product is carefully selected and verified to meet our highest quality standards. 
                  Every detail has been meticulously crafted to ensure an exceptional experience.
                </p>
              </div>
            )}

            {activeTab === 'specifications' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <div className="flex justify-between border-b border-white/20 pb-2">
                    <span className="text-white/70">Category</span>
                    <span className="text-white font-semibold">{product.category}</span>
                  </div>
                  <div className="flex justify-between border-b border-white/20 pb-2">
                    <span className="text-white/70">Farmer/Vendor</span>
                    <span className="text-white font-semibold">{product.farmer}</span>
                  </div>
                  <div className="flex justify-between border-b border-white/20 pb-2">
                    <span className="text-white/70">Organic</span>
                    <span className="text-white font-semibold">{product.is_organic ? 'Yes' : 'No'}</span>
                  </div>
                </div>
                <div className="space-y-3">
                  <div className="flex justify-between border-b border-white/20 pb-2">
                    <span className="text-white/70">Stock</span>
                    <span className="text-white font-semibold">{product.stock_quantity} units</span>
                  </div>
                  <div className="flex justify-between border-b border-white/20 pb-2">
                    <span className="text-white/70">Unit</span>
                    <span className="text-white font-semibold">{product.unit || 'piece'}</span>
                  </div>
                  <div className="flex justify-between border-b border-white/20 pb-2">
                    <span className="text-white/70">Rating</span>
                    <span className="text-white font-semibold">{product.rating}/5 ⭐</span>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'reviews' && (
              <div className="space-y-6">
                {[1, 2, 3].map((review) => (
                  <div key={review} className="bg-white/5 rounded-2xl p-6 border border-white/10">
                    <div className="flex items-center gap-4 mb-4">
                      <div className="w-12 h-12 bg-gradient-to-r from-orange-500 to-pink-500 rounded-2xl flex items-center justify-center text-white font-bold">
                        U
                      </div>
                      <div>
                        <div className="text-white font-semibold">Premium Customer</div>
                        <div className="text-white/70 text-sm">Verified Purchase</div>
                      </div>
                    </div>
                    <div className="text-yellow-300 text-lg mb-2">★★★★★</div>
                    <p className="text-white/80">
                      Absolutely love this product! The quality exceeds expectations and the service was exceptional. 
                      Will definitely purchase again from Sheger Market!
                    </p>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'shipping' && (
              <div className="space-y-4">
                <div className="bg-white/5 rounded-2xl p-6 border border-white/10">
                  <h4 className="text-white font-semibold text-lg mb-3">🚚 Premium Delivery</h4>
                  <p className="text-white/80">
                    • Free delivery on orders over $50<br/>
                    • Express shipping available<br/>
                    • Same-day delivery in select areas<br/>
                    • Real-time tracking
                  </p>
                </div>
                <div className="bg-white/5 rounded-2xl p-6 border border-white/10">
                  <h4 className="text-white font-semibold text-lg mb-3">↩️ Return Policy</h4>
                  <p className="text-white/80">
                    • 30-day hassle-free returns<br/>
                    • Free return shipping<br/>
                    • Instant refund processing<br/>
                    • No questions asked
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;