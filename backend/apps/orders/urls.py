from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views
from .reports import AdminMarketReport

# Initialize router for ViewSets
router = DefaultRouter()
router.register(r'orders', views.OrderViewSet, basename='order')
router.register(r'payments', views.PaymentViewSet, basename='payment')  # Changed from transactions
router.register(r'deliveries', views.DeliveryViewSet, basename='delivery')

urlpatterns = [
    path('admin-report/', AdminMarketReport.as_view(), name='admin-market-report'),
    # ==================== 🛒 ORDERS ====================
    path('', include(router.urls)),
    
    # ==================== 🛍️ SHOPPING CART & CHECKOUT ====================
    path('cart/', views.CartView.as_view(), name='cart'),
    path('checkout/', views.CheckoutView.as_view(), name='checkout'),
    path('create-from-cart/', views.create_order_from_cart, name='create-order-from-cart'),
    
    # ==================== 📊 ORDER MANAGEMENT ====================
    path('my-orders/', views.OrderViewSet.as_view({'get': 'my_orders'}), name='my-orders'),
    path('farmer-orders/', views.OrderViewSet.as_view({'get': 'farmer_orders'}), name='farmer-orders'),
    path('analytics/', views.OrderAnalyticsView.as_view(), name='order-analytics'),
    
    # ==================== 🔄 ORDER ACTIONS ====================
    path('orders/<uuid:pk>/cancel/', views.OrderViewSet.as_view({'post': 'cancel'}), name='cancel-order'),
    path('orders/<uuid:pk>/confirm-payment/', views.OrderViewSet.as_view({'post': 'confirm_payment'}), name='confirm-payment'),
    path('orders/<uuid:pk>/payment-details/', views.OrderViewSet.as_view({'get': 'payment_details'}), name='order-payment-details'),
    
    # ==================== 💳 PAYMENT ACTIONS ====================
    path('payments/<uuid:pk>/mark-paid/', views.PaymentViewSet.as_view({'post': 'mark_as_paid'}), name='mark-payment-paid'),
    path('payments/<uuid:pk>/mark-failed/', views.PaymentViewSet.as_view({'post': 'mark_as_failed'}), name='mark-payment-failed'),
    path('payments/<uuid:pk>/process/', views.PaymentViewSet.as_view({'post': 'process_payment'}), name='process-payment'),
    
    # ==================== 🚚 DELIVERY MANAGEMENT ====================
    path('deliveries/<uuid:pk>/update-location/', views.DeliveryViewSet.as_view({'post': 'update_location'}), name='update-delivery-location'),
    path('deliveries/<uuid:pk>/mark-delivered/', views.DeliveryViewSet.as_view({'post': 'mark_delivered'}), name='mark-delivered'),
]

"""
📋 ORDERS API ENDPOINTS DOCUMENTATION

## 🛒 ORDER MANAGEMENT:
GET    /api/v1/orders/orders/              # List orders
POST   /api/v1/orders/orders/              # Create order (Customer)
GET    /api/v1/orders/orders/{id}/         # Get order details
PUT    /api/v1/orders/orders/{id}/         # Update order (Owner/Admin)
DELETE /api/v1/orders/orders/{id}/         # Delete order (Admin only)

## 🛍️ SHOPPING & CHECKOUT:
GET    /api/v1/orders/cart/                # Get cart (Customer)
POST   /api/v1/orders/cart/                # Add to cart (Customer)
POST   /api/v1/orders/checkout/            # Checkout (Customer)
POST   /api/v1/orders/create-from-cart/    # Create order from cart

## 📊 ORDER LISTS:
GET    /api/v1/orders/my-orders/           # Get my orders (Customer)
GET    /api/v1/orders/farmer-orders/       # Get farmer's orders

## 🔄 ORDER ACTIONS:
POST   /api/v1/orders/orders/{id}/cancel/  # Cancel order
POST   /api/v1/orders/orders/{id}/confirm-payment/ # Confirm payment
GET    /api/v1/orders/orders/{id}/payment-details/ # Get payment details

## 💳 PAYMENT MANAGEMENT:
GET    /api/v1/orders/payments/            # List payments
GET    /api/v1/orders/payments/{id}/       # Get payment details
POST   /api/v1/orders/payments/{id}/mark-paid/ # Mark payment as paid
POST   /api/v1/orders/payments/{id}/mark-failed/ # Mark payment as failed
POST   /api/v1/orders/payments/{id}/process/ # Process payment

## 🚚 DELIVERY MANAGEMENT:
GET    /api/v1/orders/deliveries/          # List deliveries
POST   /api/v1/orders/deliveries/{id}/update-location/ # Update delivery location
POST   /api/v1/orders/deliveries/{id}/mark-delivered/ # Mark as delivered

## 📈 ANALYTICS:
GET    /api/v1/orders/analytics/           # Order analytics

## 🛡️ PERMISSIONS:
- Customers: Cart, checkout, own orders
- Farmers: Farmer orders, order management for their products
- Admin: All orders, payments, deliveries
- Drivers: Delivery management
"""