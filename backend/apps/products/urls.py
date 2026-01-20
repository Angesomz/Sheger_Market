from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views

# Initialize router for ViewSets
router = DefaultRouter()
router.register(r'products', views.ProductViewSet, basename='product')
router.register(r'reviews', views.ProductReviewViewSet, basename='review')
router.register(r'wishlist', views.WishlistViewSet, basename='wishlist')
router.register(r'images', views.ProductImageViewSet, basename='product-image')
# REMOVED: router.register(r'categories', views.CategoryListView, basename='category') - CategoryListView is not a ViewSet

urlpatterns = [
    # ==================== 🛒 PRODUCTS ====================
    path('', include(router.urls)),
    
    # ==================== 🔍 SEARCH & DISCOVERY ====================
    path('search/', views.ProductSearchView.as_view(), name='product-search'),
    path('featured/', views.ProductViewSet.as_view({'get': 'featured'}), name='featured-products'),
    path('recommendations/<int:product_id>/', views.product_recommendations, name='product-recommendations'),
    
    # ==================== 📊 ANALYTICS ====================
    path('analytics/', views.ProductViewSet.as_view({'get': 'analytics'}), name='product-analytics'),
    
    # ==================== ⭐ REVIEWS ====================
    path('reviews/<int:pk>/mark-helpful/', views.ProductReviewViewSet.as_view({'post': 'mark_helpful'}), name='mark-review-helpful'),
    
    # ==================== 💝 WISHLIST ====================
    path('wishlist/my-wishlist/', views.WishlistViewSet.as_view({'get': 'my_wishlist'}), name='my-wishlist'),
    
    # ==================== 🏷️ CATEGORIES ====================
    path('categories/', views.CategoryListView.as_view(), name='category-list'),  # FIXED: Regular path for ListAPIView
]

"""
📋 PRODUCTS API ENDPOINTS DOCUMENTATION

## 🛒 PRODUCT MANAGEMENT:
GET    /api/v1/products/products/              # List all products
POST   /api/v1/products/products/              # Create product (Farmer only)
GET    /api/v1/products/products/{id}/         # Get product details
PUT    /api/v1/products/products/{id}/         # Update product (Owner only)
DELETE /api/v1/products/products/{id}/         # Delete product (Owner only)

## 🔍 SEARCH & DISCOVERY:
POST   /api/v1/products/search/                # Advanced product search
GET    /api/v1/products/featured/              # Get featured products
GET    /api/v1/products/recommendations/{id}/  # Get product recommendations

## 📊 ANALYTICS:
GET    /api/v1/products/analytics/             # Farmer product analytics

## ⭐ REVIEWS & RATINGS:
GET    /api/v1/products/reviews/               # List all reviews
POST   /api/v1/products/reviews/               # Create review (Customer only)
GET    /api/v1/products/reviews/{id}/          # Get review details
PUT    /api/v1/products/reviews/{id}/          # Update review (Owner only)
DELETE /api/v1/products/reviews/{id}/          # Delete review (Owner only)
POST   /api/v1/products/reviews/{id}/mark-helpful/ # Mark review as helpful

## 💝 WISHLIST MANAGEMENT:
GET    /api/v1/products/wishlist/              # List wishlist items
POST   /api/v1/products/wishlist/              # Add to wishlist
DELETE /api/v1/products/wishlist/{id}/         # Remove from wishlist
GET    /api/v1/products/wishlist/my-wishlist/  # Get my wishlist

## 🏷️ CATEGORIES:
GET    /api/v1/products/categories/            # List all categories

## 🛡️ PERMISSIONS:
- Public: Product list, search, categories, reviews (read)
- Customers: Reviews (create), Wishlist
- Farmers: Product management, Analytics
- Admin: All operations
"""