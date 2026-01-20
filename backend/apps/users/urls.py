from django.urls import path, include
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenVerifyView
from . import views

# Initialize router for ViewSets
router = DefaultRouter()

urlpatterns = [
    # ==================== 🔐 AUTHENTICATION ====================
    path('register/', views.UserRegistrationView.as_view(), name='user-register'),
    path('login/', views.UserLoginView.as_view(), name='user-login'),
    path('logout/', views.LogoutView.as_view(), name='user-logout'),
    path('token/verify/', TokenVerifyView.as_view(), name='token-verify'),
    
    # ==================== 👤 PROFILE MANAGEMENT ====================
    path('profile/', views.UserProfileView.as_view(), name='user-profile'),
    path('profile/change-password/', views.ChangePasswordView.as_view(), name='change-password'),
    path('profile/verify-email/', views.verify_user_email, name='verify-email'),
    path('profile/verify-phone/', views.verify_user_phone, name='verify-phone'),
    
    # ==================== 🔄 PASSWORD RESET ====================
    path('password-reset/request/', views.PasswordResetRequestView.as_view(), name='password-reset-request'),
    path('password-reset/confirm/', views.PasswordResetConfirmView.as_view(), name='password-reset-confirm'),
    
    # ==================== 👥 USER MANAGEMENT ====================
    path('farmers/', views.FarmerListView.as_view(), name='farmer-list'),
    path('farmers/<int:pk>/', views.FarmerProfileSerializer, name='farmer-detail'),
    
    # ==================== 🛡️ ADMIN ENDPOINTS ====================
    path('users/', views.UserListView.as_view(), name='user-list'),
    path('users/<int:pk>/', views.UserProfileSerializer, name='user-detail'),
    
    # ==================== 📊 ANALYTICS ====================
    path('stats/registration/', views.UserListView.as_view(), name='user-registration-stats'),
    
    # Include router URLs
    path('', include(router.urls)),
]

"""
📋 USERS API ENDPOINTS DOCUMENTATION

## 🔐 Authentication Flow:
POST   /api/v1/auth/register/          # Register new user (Customer/Farmer)
POST   /api/v1/auth/login/             # Login & get JWT tokens
POST   /api/v1/auth/logout/            # Logout & blacklist refresh token
POST   /api/v1/auth/token/verify/      # Verify token validity

## 👤 Profile Management:
GET    /api/v1/auth/profile/           # Get user profile
PUT    /api/v1/auth/profile/           # Update user profile
POST   /api/v1/auth/profile/change-password/  # Change password
POST   /api/v1/auth/profile/verify-email/     # Verify email
POST   /api/v1/auth/profile/verify-phone/     # Verify phone

## 🔄 Password Reset:
POST   /api/v1/auth/password-reset/request/   # Request OTP
POST   /api/v1/auth/password-reset/confirm/   # Confirm with OTP

## 👥 User Lists:
GET    /api/v1/auth/farmers/           # List all farmers (Public)
GET    /api/v1/auth/users/             # List all users (Admin only)

## 🛡️ Permissions:
- Public: Registration, Login, Farmer list
- Authenticated: Profile management, Password reset
- Admin: User list, User management
"""