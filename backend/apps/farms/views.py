from rest_framework import status, generics, permissions, filters, serializers
from rest_framework.decorators import api_view, permission_classes, action
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.viewsets import ModelViewSet
from django_filters.rest_framework import DjangoFilterBackend
from django.db.models import Q, Count, Avg, Sum, F  # Added F import
from django.utils import timezone

from .models import Farm, FarmImage, FarmingPractice
from .serializers import (
    FarmSerializer, FarmDetailSerializer, FarmCreateSerializer,
    FarmImageSerializer, FarmingPracticeSerializer, FarmAnalyticsSerializer
)
from apps.core.permissions import IsFarmOwnerOrReadOnly, IsFarmer


class FarmViewSet(ModelViewSet):
    """
    Farm ViewSet with comprehensive farm management
    """
    queryset = Farm.objects.select_related('farmer').prefetch_related(
        'images', 'practices', 'products'
    ).filter(is_active=True)
    
    permission_classes = [permissions.IsAuthenticatedOrReadOnly, IsFarmOwnerOrReadOnly]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['farm_type', 'certification', 'sub_city', 'is_verified']
    search_fields = ['name', 'description', 'sub_city', 'farmer__first_name', 'farmer__last_name']
    ordering_fields = ['average_rating', 'total_products', 'created_at']
    ordering = ['-created_at']
    
    def get_serializer_class(self):
        if self.action == 'create':
            return FarmCreateSerializer
        elif self.action == 'retrieve':
            return FarmDetailSerializer
        return FarmSerializer
    
    def get_queryset(self):
        queryset = super().get_queryset()
        
        # Filter by verification status if requested
        verified_only = self.request.query_params.get('verified_only')
        if verified_only and verified_only.lower() == 'true':
            queryset = queryset.filter(is_verified=True)
        
        return queryset
    
    def perform_create(self, serializer):
        # Automatically set the farmer to the current user
        serializer.save(farmer=self.request.user)
    
    @action(detail=True, methods=['post'])
    def verify(self, request, pk=None):
        """Verify a farm (Admin only)"""
        if not request.user.is_staff:
            return Response(
                {'error': 'Only admin users can verify farms'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        farm = self.get_object()
        farm.verify_farm()
        
        return Response({
            'message': 'Farm verified successfully',
            'verification_date': farm.verification_date
        })
    
    @action(detail=True, methods=['get'])
    def products(self, request, pk=None):
        """Get all products for a specific farm"""
        farm = self.get_object()
        products = farm.products.filter(is_active=True)
        
        # Simple pagination implementation
        page_size = 20
        page = int(request.query_params.get('page', 1))
        start = (page - 1) * page_size
        end = start + page_size
        
        paginated_products = products[start:end]
        
        from apps.products.serializers import ProductSerializer
        serializer = ProductSerializer(paginated_products, many=True)
        
        return Response({
            'results': serializer.data,
            'total_count': products.count(),
            'page': page,
            'page_size': page_size,
            'total_pages': (products.count() + page_size - 1) // page_size
        })
    
    @action(detail=False, methods=['get'])
    def my_farms(self, request):
        """Get current farmer's farms"""
        if not request.user.is_farmer:
            return Response(
                {'error': 'Only farmers can access their farms'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        farms = self.get_queryset().filter(farmer=request.user)
        serializer = self.get_serializer(farms, many=True)
        return Response(serializer.data)
    
    @action(detail=True, methods=['get'])
    def analytics(self, request, pk=None):
        """Get detailed analytics for a farm"""
        farm = self.get_object()
        
        # Check permission
        if farm.farmer != request.user and not request.user.is_staff:
            return Response(
                {'error': 'You can only view analytics for your own farms'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        # Calculate revenue using F expressions
        products = farm.products.filter(is_active=True)
        total_revenue = products.aggregate(
            total=Sum(F('price') * F('total_sold'))
        )['total'] or 0
        
        # Calculate this month's revenue
        current_month = timezone.now().month
        current_year = timezone.now().year
        this_month_revenue = products.filter(
            order_items__order__ordered_at__month=current_month,
            order_items__order__ordered_at__year=current_year
        ).aggregate(
            total=Sum(F('order_items__unit_price') * F('order_items__quantity'))
        )['total'] or 0

        analytics_data = {
            'farm_info': {
                'name': farm.name,
                'total_products': farm.total_products,
                'total_orders': farm.total_orders,
                'average_rating': float(farm.average_rating),
                'utilization_rate': float(farm.utilization_rate)
            },
            'product_stats': {
                'active_products': farm.products.filter(status='active').count(),
                'out_of_stock': farm.products.filter(status='out_of_stock').count(),
                'draft_products': farm.products.filter(status='draft').count(),
            },
            'revenue_stats': {
                'total_revenue': total_revenue,
                'this_month': this_month_revenue,
            }
        }
        
        return Response(analytics_data)


class FarmImageViewSet(ModelViewSet):
    """
    Farm Image management
    """
    queryset = FarmImage.objects.all()
    serializer_class = FarmImageSerializer
    permission_classes = [permissions.IsAuthenticated, IsFarmOwnerOrReadOnly]
    
    def perform_create(self, serializer):
        farm = serializer.validated_data['farm']
        
        # Check if user owns the farm
        if farm.farmer != self.request.user:
            raise permissions.PermissionDenied("You can only add images to your own farms")
        
        serializer.save()


class FarmingPracticeViewSet(ModelViewSet):
    """
    Farming Practice management
    """
    queryset = FarmingPractice.objects.select_related('farm')
    serializer_class = FarmingPracticeSerializer
    permission_classes = [permissions.IsAuthenticated, IsFarmOwnerOrReadOnly]
    filter_backends = [DjangoFilterBackend]
    filterset_fields = ['farm', 'practice_type', 'is_active']
    
    def perform_create(self, serializer):
        farm = serializer.validated_data['farm']
        
        # Check if user owns the farm
        if farm.farmer != self.request.user:
            raise permissions.PermissionDenied("You can only add practices to your own farms")
        
        serializer.save()


class NearbyFarmsView(APIView):
    """
    Find farms near a specific location
    """
    permission_classes = [permissions.AllowAny]
    
    def get(self, request):
        latitude = request.query_params.get('lat')
        longitude = request.query_params.get('lng')
        radius_km = request.query_params.get('radius', 10)  # Default 10km radius
        
        if not latitude or not longitude:
            return Response(
                {'error': 'Latitude and longitude parameters are required'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        try:
            lat = float(latitude)
            lng = float(longitude)
            radius = float(radius_km)
        except ValueError:
            return Response(
                {'error': 'Invalid coordinate values'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Simple distance calculation (for demonstration)
        # In production, use PostGIS or other spatial database
        farms = Farm.objects.filter(is_active=True, is_verified=True)
        
        # This is a simplified implementation
        # Real implementation would use geospatial queries
        nearby_farms = farms.filter(
            latitude__isnull=False,
            longitude__isnull=False
        )[:20]  # Limit results
        
        serializer = FarmSerializer(nearby_farms, many=True)
        
        return Response({
            'location': {'lat': lat, 'lng': lng},
            'radius_km': radius,
            'farms_found': nearby_farms.count(),
            'farms': serializer.data
        })


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def farmer_dashboard(request):
    """
    Farmer dashboard with overview statistics
    """
    if not request.user.is_farmer:
        return Response(
            {'error': 'Only farmers can access the dashboard'},
            status=status.HTTP_403_FORBIDDEN
        )
    
    farms = Farm.objects.filter(farmer=request.user, is_active=True)
    products = request.user.products.filter(is_active=True)
    
    # Calculate total revenue using F expressions
    total_revenue = products.aggregate(
        total=Sum(F('price') * F('total_sold'))
    )['total'] or 0
    
    # Calculate recent orders (last 7 days)
    one_week_ago = timezone.now() - timezone.timedelta(days=7)
    recent_orders_count = request.user.order_items.filter(
        order__ordered_at__gte=one_week_ago
    ).count()

    dashboard_data = {
        'farms_count': farms.count(),
        'products_count': products.count(),
        'verified_farms': farms.filter(is_verified=True).count(),
        'total_orders': farms.aggregate(total=Sum('total_orders'))['total'] or 0,
        'total_revenue': total_revenue,
        'low_stock_products': products.filter(
            stock_quantity__lt=10, stock_quantity__gt=0
        ).count(),
        'out_of_stock_products': products.filter(stock_quantity=0).count(),
        'recent_orders': recent_orders_count,
    }
    
    return Response(dashboard_data)