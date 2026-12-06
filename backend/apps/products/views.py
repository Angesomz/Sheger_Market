from rest_framework import status, generics, permissions, filters
from rest_framework.decorators import api_view, permission_classes, action
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.viewsets import ModelViewSet
from django_filters.rest_framework import DjangoFilterBackend
from django.db.models import Q, Count, Avg, F, Sum  # Added Sum import
from django.utils import timezone
from rest_framework import serializers
from .models import Product, Category, ProductImage, ProductReview, Wishlist
from .serializers import (  # This import will now work
    ProductSerializer, ProductDetailSerializer, ProductCreateSerializer,
    CategorySerializer, ProductImageSerializer, ProductReviewSerializer,
    WishlistSerializer, ProductSearchSerializer, ProductAnalyticsSerializer
)
from apps.core.permissions import IsFarmerOrReadOnly, IsProductOwnerOrReadOnly


class CategoryListView(generics.ListAPIView):
    """
    List all product categories with statistics
    """
    queryset = Category.objects.filter(is_active=True).annotate(
        product_count=Count('products', filter=Q(products__is_active=True))
    )
    serializer_class = CategorySerializer
    permission_classes = [permissions.AllowAny]
    pagination_class = None


class ProductViewSet(ModelViewSet):
    """
    Product ViewSet with advanced filtering, search, and analytics
    """
    queryset = Product.objects.select_related(
        'farmer', 'category'
    ).prefetch_related(
        'images', 'reviews'
    ).filter(is_active=True)
    
    permission_classes = [permissions.IsAuthenticatedOrReadOnly, IsFarmerOrReadOnly]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['category', 'farmer', 'is_organic', 'is_featured', 'status']
    search_fields = ['name', 'description', 'category__name', 'farmer__first_name', 'farmer__last_name']
    ordering_fields = ['price', 'average_rating', 'created_at', 'total_sold']
    ordering = ['-created_at']
    
    def get_serializer_class(self):
        if self.action == 'create':
            return ProductCreateSerializer
        elif self.action == 'retrieve':
            return ProductDetailSerializer
        return ProductSerializer
    
    def get_queryset(self):
        queryset = super().get_queryset()
        
        # Additional filtering based on query parameters
        min_price = self.request.query_params.get('min_price')
        max_price = self.request.query_params.get('max_price')
        min_rating = self.request.query_params.get('min_rating')
        in_stock = self.request.query_params.get('in_stock')
        
        for field, raw, lookup in (
            ('min_price', min_price, 'price__gte'),
            ('max_price', max_price, 'price__lte'),
            ('min_rating', min_rating, 'average_rating__gte'),
        ):
            if raw not in (None, ''):
                value = serializers.DecimalField(max_digits=12, decimal_places=2, min_value=0).run_validation(raw)
                queryset = queryset.filter(**{lookup: value})
        if in_stock is not None and serializers.BooleanField().run_validation(in_stock):
            queryset = queryset.filter(stock_quantity__gt=0)

        return queryset
    
    def perform_create(self, serializer):
        # Automatically set the farmer to the current user
        serializer.save(farmer=self.request.user)
    
    @action(detail=True, methods=['post'])
    def toggle_featured(self, request, pk=None):
        """Toggle featured status of a product (Admin/Farmer only)"""
        product = self.get_object()
        
        if not request.user.is_staff and product.farmer != request.user:
            return Response(
                {'error': 'You do not have permission to perform this action.'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        product.is_featured = not product.is_featured
        product.save()
        
        return Response({
            'message': f'Product {"featured" if product.is_featured else "unfeatured"} successfully',
            'is_featured': product.is_featured
        })
    
    @action(detail=False, methods=['get'])
    def featured(self, request):
        """Get featured products"""
        featured_products = self.get_queryset().filter(
            is_featured=True, 
            status='active',
            stock_quantity__gt=0
        )[:10]
        
        serializer = self.get_serializer(featured_products, many=True)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'])
    def analytics(self, request):
        """Get product analytics for the current farmer"""
        if not request.user.is_farmer:
            return Response(
                {'error': 'Only farmers can access analytics'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        farmer_products = self.get_queryset().filter(farmer=request.user)
        
        analytics = {
            'total_products': farmer_products.count(),
            'active_products': farmer_products.filter(status='active').count(),
            'out_of_stock_products': farmer_products.filter(status='out_of_stock').count(),
            'total_sold': farmer_products.aggregate(total=Sum('total_sold'))['total'] or 0,
            'average_rating': farmer_products.aggregate(avg=Avg('average_rating'))['avg'] or 0,
            'total_revenue': farmer_products.aggregate(
                total=Sum(F('price') * F('total_sold'))
            )['total'] or 0,
        }
        
        return Response(analytics)


class ProductReviewViewSet(ModelViewSet):
    """
    Product Review ViewSet with verification and helpful votes
    """
    queryset = ProductReview.objects.select_related('product', 'customer').filter(is_active=True)
    serializer_class = ProductReviewSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]
    filter_backends = [DjangoFilterBackend, filters.OrderingFilter]
    filterset_fields = ['product', 'customer', 'rating']
    ordering_fields = ['created_at', 'rating', 'helpful_count']
    ordering = ['-created_at']
    
    def perform_create(self, serializer):
        # Check if user has purchased this product (simplified verification)
        has_purchased = self.request.user.orders.filter(
            items__product=serializer.validated_data['product'],
            status='delivered'
        ).exists()
        
        serializer.save(
            customer=self.request.user,
            is_verified_purchase=has_purchased
        )
    
    @action(detail=True, methods=['post'])
    def mark_helpful(self, request, pk=None):
        """Mark a review as helpful"""
        review = self.get_object()
        
        # Prevent users from marking their own reviews as helpful
        if review.customer == request.user:
            return Response(
                {'error': 'You cannot mark your own review as helpful'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        review.helpful_count += 1
        review.save()
        
        return Response({
            'message': 'Review marked as helpful',
            'helpful_count': review.helpful_count
        })


class WishlistViewSet(ModelViewSet):
    """
    Wishlist management for customers
    """
    queryset = Wishlist.objects.select_related('product', 'customer')
    serializer_class = WishlistSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        return self.queryset.filter(customer=self.request.user)
    
    def create(self, request, *args, **kwargs):
        try:
            return super().create(request, *args, **kwargs)
        except serializers.ValidationError as e:
            # Handle the "already in wishlist" validation error
            if "already in your wishlist" in str(e):
                return Response(
                    {'error': 'Product is already in your wishlist'},
                    status=status.HTTP_400_BAD_REQUEST
                )
            raise e
    
    @action(detail=False, methods=['get'])
    def my_wishlist(self, request):
        """Get current user's wishlist"""
        wishlist_items = self.get_queryset()
        serializer = self.get_serializer(wishlist_items, many=True)
        return Response(serializer.data)


class ProductSearchView(APIView):
    """
    Advanced product search with filters
    """
    permission_classes = [permissions.AllowAny]
    
    def post(self, request):
        serializer = ProductSearchSerializer(data=request.data)
        
        if serializer.is_valid():
            search_query = serializer.validated_data.get('query', '')
            category = serializer.validated_data.get('category')
            min_price = serializer.validated_data.get('min_price')
            max_price = serializer.validated_data.get('max_price')
            min_rating = serializer.validated_data.get('min_rating')
            is_organic = serializer.validated_data.get('is_organic')
            in_stock = serializer.validated_data.get('in_stock')
            
            # Build search query
            products = Product.objects.filter(is_active=True, status='active')
            
            if search_query:
                products = products.filter(
                    Q(name__icontains=search_query) |
                    Q(description__icontains=search_query) |
                    Q(category__name__icontains=search_query) |
                    Q(farmer__first_name__icontains=search_query) |
                    Q(farmer__last_name__icontains=search_query)
                )
            
            if category:
                products = products.filter(category=category)
            if min_price:
                products = products.filter(price__gte=min_price)
            if max_price:
                products = products.filter(price__lte=max_price)
            if min_rating:
                products = products.filter(average_rating__gte=min_rating)
            if is_organic is not None:
                products = products.filter(is_organic=is_organic)
            if in_stock:
                products = products.filter(stock_quantity__gt=0)
            
            # Order by relevance
            products = products.order_by('-is_featured', '-average_rating', '-created_at')
            
            # Simple pagination
            page_size = 20
            page = int(request.query_params.get('page', 1))
            start = (page - 1) * page_size
            end = start + page_size
            
            paginated_products = products[start:end]
            serializer = ProductSerializer(paginated_products, many=True)
            
            return Response({
                'results': serializer.data,
                'total_count': products.count(),
                'page': page,
                'page_size': page_size,
                'total_pages': (products.count() + page_size - 1) // page_size
            })
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET'])
@permission_classes([permissions.AllowAny])
def product_recommendations(request, product_id):
    """
    Get product recommendations based on similar products
    """
    try:
        product = Product.objects.get(pk=product_id, is_active=True)
        
        # Simple recommendation based on same category
        recommendations = Product.objects.filter(
            category=product.category,
            is_active=True,
            status='active'
        ).exclude(pk=product_id).order_by('-average_rating', '-total_sold')[:8]
        
        serializer = ProductSerializer(recommendations, many=True)
        return Response(serializer.data)
    
    except Product.DoesNotExist:
        return Response(
            {'error': 'Product not found'},
            status=status.HTTP_404_NOT_FOUND
        )


class ProductImageViewSet(ModelViewSet):
    """
    Product Image management
    """
    queryset = ProductImage.objects.all()
    serializer_class = ProductImageSerializer
    permission_classes = [permissions.IsAuthenticated, IsProductOwnerOrReadOnly]
    
    def perform_create(self, serializer):
        product = serializer.validated_data['product']
        
        # Check if user owns the product
        if product.farmer != self.request.user:
            raise permissions.PermissionDenied("You can only add images to your own products")
        
        serializer.save()