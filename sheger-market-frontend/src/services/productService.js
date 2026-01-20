// src/services/productService.js
import api from './api';

// Mock products data for when backend is not available
const mockProducts = [
  {
    id: 1,
    name: "Fresh Organic Tomatoes",
    description: "Freshly harvested organic tomatoes from local farms in the Ethiopian highlands. Perfect for salads, stews, and traditional dishes.",
    price: 2.99,
    image: "/api/placeholder/300/200",
    category: "vegetables",
    farmer: "Abebe Farms",
    stock_quantity: 50,
    is_organic: true,
    rating: 4.5,
    reviews: 23
  },
  {
    id: 2,
    name: "Ethiopian Coffee Beans",
    description: "Premium Ethiopian coffee beans from Yirgacheffe, freshly roasted. Experience the authentic taste of Ethiopian coffee.",
    price: 12.99,
    image: "/api/placeholder/300/200",
    category: "beverages",
    farmer: "Kafa Coffee",
    stock_quantity: 25,
    is_organic: true,
    rating: 4.8,
    reviews: 45
  },
  {
    id: 3,
    name: "Organic Honey",
    description: "Pure organic honey harvested from the Ethiopian highlands. Natural sweetener with rich flavor and health benefits.",
    price: 8.99,
    image: "/api/placeholder/300/200",
    category: "sweets",
    farmer: "Highland Bees",
    stock_quantity: 30,
    is_organic: true,
    rating: 4.6,
    reviews: 18
  },
  {
    id: 4,
    name: "Fresh Avocados",
    description: "Creamy, ripe avocados perfect for your recipes. Grown in the fertile soils of Southern Ethiopia.",
    price: 4.99,
    image: "/api/placeholder/300/200",
    category: "fruits",
    farmer: "Tropical Fruits Co.",
    stock_quantity: 40,
    is_organic: false,
    rating: 4.3,
    reviews: 31
  },
  {
    id: 5,
    name: "Traditional Injera",
    description: "Authentic Ethiopian injera, made with 100% teff flour. The foundation of every Ethiopian meal.",
    price: 6.99,
    image: "/api/placeholder/300/200",
    category: "grains",
    farmer: "Teff Masters",
    stock_quantity: 20,
    is_organic: true,
    rating: 4.7,
    reviews: 56
  },
  {
    id: 6,
    name: "Fresh Milk",
    description: "Farm-fresh milk from grass-fed cows. Rich in nutrients and perfect for your family.",
    price: 3.49,
    image: "/api/placeholder/300/200",
    category: "dairy",
    farmer: "Dairy Fresh Farms",
    stock_quantity: 35,
    is_organic: true,
    rating: 4.4,
    reviews: 27
  },
  {
    id: 7,
    name: "Berbere Spice",
    description: "Authentic Ethiopian berbere spice blend. The essential ingredient for traditional Ethiopian cuisine.",
    price: 5.99,
    image: "/api/placeholder/300/200",
    category: "spices",
    farmer: "Spice Masters",
    stock_quantity: 60,
    is_organic: true,
    rating: 4.9,
    reviews: 89
  },
  {
    id: 8,
    name: "Fresh Potatoes",
    description: "Locally grown potatoes, perfect for various dishes. High quality and fresh from the farm.",
    price: 1.99,
    image: "/api/placeholder/300/200",
    category: "vegetables",
    farmer: "Highland Harvest",
    stock_quantity: 75,
    is_organic: false,
    rating: 4.2,
    reviews: 34
  }
];

export const productService = {
  async getProducts() {
    try {
      const response = await api.get('/api/v1/products/products/');
      console.log('✅ Products loaded from backend');
      return response.data;
    } catch (error) {
      console.warn('⚠️ Backend not available, using demo products data');
      console.log('💡 To connect to your backend:');
      console.log('   1. Start your Django server: python manage.py runserver');
      console.log('   2. Ensure products endpoint exists: /api/v1/products/products/');
      
      // Return mock data with a small delay to simulate loading
      return new Promise((resolve) => {
        setTimeout(() => {
          resolve(mockProducts);
        }, 800);
      });
    }
  },

  async getProduct(id) {
    try {
      const response = await api.get(`/api/v1/products/products/${id}/`);
      return response.data;
    } catch (error) {
      console.warn('Backend not available, using mock product data');
      const product = mockProducts.find(p => p.id === parseInt(id)) || mockProducts[0];
      return new Promise((resolve) => {
        setTimeout(() => resolve(product), 500);
      });
    }
  },

  async getCategories() {
    try {
      const response = await api.get('/api/v1/products/categories/');
      return response.data;
    } catch (error) {
      console.warn('Backend not available, using mock categories');
      const mockCategories = [
        { id: 1, name: "Vegetables", product_count: 15, image: "🥦" },
        { id: 2, name: "Fruits", product_count: 12, image: "🍎" },
        { id: 3, name: "Grains", product_count: 8, image: "🌾" },
        { id: 4, name: "Dairy", product_count: 6, image: "🥛" },
        { id: 5, name: "Beverages", product_count: 10, image: "☕" },
        { id: 6, name: "Spices", product_count: 7, image: "🌶️" }
      ];
      return new Promise((resolve) => {
        setTimeout(() => resolve(mockCategories), 300);
      });
    }
  },

  async searchProducts(query) {
    try {
      const response = await api.post('/api/v1/products/search/', { query });
      return response.data;
    } catch (error) {
      console.warn('Backend not available, using mock search');
      const filteredProducts = mockProducts.filter(product =>
        product.name.toLowerCase().includes(query.toLowerCase()) ||
        product.description.toLowerCase().includes(query.toLowerCase()) ||
        product.category.toLowerCase().includes(query.toLowerCase())
      );
      return new Promise((resolve) => {
        setTimeout(() => {
          resolve({
            results: filteredProducts,
            total_count: filteredProducts.length,
            query: query
          });
        }, 600);
      });
    }
  },

  async getFeaturedProducts() {
    try {
      const response = await api.get('/api/v1/products/featured/');
      return response.data;
    } catch (error) {
      console.warn('Backend not available, using mock featured products');
      // Return products with highest ratings as featured
      const featured = [...mockProducts]
        .sort((a, b) => b.rating - a.rating)
        .slice(0, 4);
      return new Promise((resolve) => {
        setTimeout(() => resolve(featured), 400);
      });
    }
  }
};