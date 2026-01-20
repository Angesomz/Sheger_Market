"""
URL configuration for config project - PRO VERSION.
"""

from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from django.http import JsonResponse
from django.utils import timezone
from django.views.generic import RedirectView

# DRF imports for API documentation
from rest_framework import permissions
from drf_spectacular.views import SpectacularAPIView, SpectacularRedocView, SpectacularSwaggerView

# JWT imports
from rest_framework_simplejwt.views import TokenRefreshView, TokenVerifyView

# Simple health check view
def health_check(request):
    return JsonResponse({
        'status': 'healthy',
        'timestamp': timezone.now().isoformat(),
        'service': 'Sheger Market API',
        'version': '1.0.0'
    })

# API Root view
def api_root(request):
    base_url = request.build_absolute_uri('/')[:-1]  # Get base URL without trailing slash
    
    return JsonResponse({
        'message': 'Welcome to Sheger Market API - PRO Version',
        'version': '1.0.0',
        'timestamp': timezone.now().isoformat(),
        'endpoints': {
            'documentation': {
                'swagger': f'{base_url}/swagger/',
                'redoc': f'{base_url}/redoc/',
                'schema': f'{base_url}/api/schema/'
            },
            'authentication': {
                'register': f'{base_url}/api/v1/auth/register/',
                'login': f'{base_url}/api/v1/auth/login/',
                'token_refresh': f'{base_url}/api/v1/token/refresh/',
                'token_verify': f'{base_url}/api/v1/token/verify/'
            },
            'api_endpoints': {
                'users': f'{base_url}/api/v1/auth/',
                'products': f'{base_url}/api/v1/products/',
                'farms': f'{base_url}/api/v1/farms/',
                'orders': f'{base_url}/api/v1/orders/'
            },
            'health_check': f'{base_url}/health/',
            'admin_panel': f'{base_url}/admin/'
        },
        'support': {
            'email': 'support@shegermarket.com',
            'documentation': f'{base_url}/swagger/'
        }
    })

urlpatterns = [
    # Root URL - API Welcome Page
    path('', api_root, name='api-root'),
    
    # Django Admin
    path('admin/', admin.site.urls),
    
    # API Documentation - DRF Spectacular (Modern, no coreapi dependency)
    path('api/schema/', SpectacularAPIView.as_view(), name='schema'),
    path('api/schema/swagger-ui/', SpectacularSwaggerView.as_view(url_name='schema'), name='swagger-ui'),
    path('api/schema/redoc/', SpectacularRedocView.as_view(url_name='schema'), name='redoc'),
    
    # Redirects for cleaner documentation URLs
    path('swagger/', RedirectView.as_view(pattern_name='swagger-ui', permanent=True)),
    path('redoc/', RedirectView.as_view(pattern_name='redoc', permanent=True)),
    path('docs/', RedirectView.as_view(pattern_name='swagger-ui', permanent=True)),
    path('documentation/', RedirectView.as_view(pattern_name='swagger-ui', permanent=True)),
    
    # API Version 1
    path('api/v1/auth/', include('apps.users.urls')),
    path('api/v1/products/', include('apps.products.urls')),
    path('api/v1/farms/', include('apps.farms.urls')),
    path('api/v1/orders/', include('apps.orders.urls')),
    
    # JWT Token Management
    path('api/v1/token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('api/v1/token/verify/', TokenVerifyView.as_view(), name='token_verify'),
    
    # Health Check
    path('health/', health_check, name='health-check'),
]

# Serve media files in development
if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)

# Custom Admin Site Configuration
admin.site.site_header = 'Sheger Market Administration'
admin.site.site_title = 'Sheger Market Admin'
admin.site.index_title = 'Dashboard'