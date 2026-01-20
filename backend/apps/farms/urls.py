from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views

# Initialize router for ViewSets
router = DefaultRouter()
router.register(r'farms', views.FarmViewSet, basename='farm')
router.register(r'farm-images', views.FarmImageViewSet, basename='farm-image')
router.register(r'farming-practices', views.FarmingPracticeViewSet, basename='farming-practice')

urlpatterns = [
    # ==================== 🌾 FARMS ====================
    path('', include(router.urls)),
    
    # ==================== 📍 LOCATION & DISCOVERY ====================
    path('nearby/', views.NearbyFarmsView.as_view(), name='nearby-farms'),
    
    # ==================== 👨‍🌾 FARMER DASHBOARD ====================
    path('dashboard/', views.farmer_dashboard, name='farmer-dashboard'),
    path('my-farms/', views.FarmViewSet.as_view({'get': 'my_farms'}), name='my-farms'),
    
    # ==================== 📊 ANALYTICS ====================
    path('farms/<int:pk>/analytics/', views.FarmViewSet.as_view({'get': 'analytics'}), name='farm-analytics'),
    path('farms/<int:pk>/products/', views.FarmViewSet.as_view({'get': 'products'}), name='farm-products'),
    
    # ==================== ✅ VERIFICATION ====================
    path('farms/<int:pk>/verify/', views.FarmViewSet.as_view({'post': 'verify'}), name='verify-farm'),
]

"""
📋 FARMS API ENDPOINTS DOCUMENTATION

## 🌾 FARM MANAGEMENT:
GET    /api/v1/farms/farms/              # List all farms
POST   /api/v1/farms/farms/              # Create farm (Farmer only)
GET    /api/v1/farms/farms/{id}/         # Get farm details
PUT    /api/v1/farms/farms/{id}/         # Update farm (Owner only)
DELETE /api/v1/farms/farms/{id}/         # Delete farm (Owner only)

## 📍 LOCATION & DISCOVERY:
GET    /api/v1/farms/nearby/             # Find farms near location
GET    /api/v1/farms/farms/{id}/products/ # Get farm's products

## 👨‍🌾 FARMER DASHBOARD:
GET    /api/v1/farms/dashboard/          # Farmer dashboard overview
GET    /api/v1/farms/my-farms/           # Get farmer's farms

## 📊 ANALYTICS:
GET    /api/v1/farms/farms/{id}/analytics/ # Detailed farm analytics

## 🖼️ FARM IMAGES:
GET    /api/v1/farms/farm-images/        # List farm images
POST   /api/v1/farms/farm-images/        # Upload farm image (Owner only)
DELETE /api/v1/farms/farm-images/{id}/   # Delete farm image (Owner only)

## 🌱 FARMING PRACTICES:
GET    /api/v1/farms/farming-practices/  # List farming practices
POST   /api/v1/farms/farming-practices/  # Add practice (Owner only)
PUT    /api/v1/farms/farming-practices/{id}/ # Update practice (Owner only)

## ✅ VERIFICATION:
POST   /api/v1/farms/farms/{id}/verify/  # Verify farm (Admin only)

## 🛡️ PERMISSIONS:
- Public: Farm list, nearby farms, farm details
- Farmers: Farm management, dashboard, analytics
- Admin: Farm verification, all operations
"""