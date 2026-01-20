from rest_framework import status, generics, permissions, filters, serializers
from rest_framework.decorators import api_view, permission_classes, action
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.viewsets import ModelViewSet
from django_filters.rest_framework import DjangoFilterBackend
from django.db.models import Q, Count, Sum, F, Avg
from django.utils import timezone
from django.db import transaction

from .models import Order, OrderItem, Payment, Delivery  # Changed Transaction to Payment
from .serializers import (
    OrderSerializer, OrderDetailSerializer, OrderCreateSerializer,
    OrderItemSerializer, PaymentSerializer, DeliverySerializer,  # Changed TransactionSerializer to PaymentSerializer
    CartSerializer, CheckoutSerializer
)
from apps.core.permissions import IsOrderOwnerOrReadOnly, IsCustomer


class CartView(APIView):
    """
    Shopping cart management
    """
    permission_classes = [permissions.IsAuthenticated, IsCustomer]
    
    def get(self, request):
        """Get current user's cart items"""
        # For now, we'll handle cart in session or frontend
        # In a real implementation, you might have a Cart model
        return Response({
            'message': 'Cart endpoint - implement based on your cart strategy'
        })
    
    def post(self, request):
        """Add item to cart"""
        serializer = CartSerializer(data=request.data)
        
        if serializer.is_valid():
            # Cart logic would go here
            # This could be session-based or database-based
            return Response({
                'message': 'Item added to cart',
                'cart_item': serializer.validated_data
            })
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class OrderViewSet(ModelViewSet):
    """
    Order ViewSet with complete order management
    """
    queryset = Order.objects.select_related(
        'customer'
    ).prefetch_related(
        'items', 'items__product', 'payment', 'delivery'  # Changed transactions to payment
    )
    
    permission_classes = [permissions.IsAuthenticated, IsOrderOwnerOrReadOnly]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['status', 'payment_status', 'payment_method']
    search_fields = ['order_number', 'customer__username', 'customer_phone']
    ordering_fields = ['ordered_at', 'total_amount']
    ordering = ['-ordered_at']
    
    def get_serializer_class(self):
        if self.action == 'create':
            return OrderCreateSerializer
        elif self.action == 'retrieve':
            return OrderDetailSerializer
        return OrderSerializer
    
    def get_queryset(self):
        user = self.request.user
        
        if user.is_staff:
            return self.queryset.all()
        elif user.is_farmer:
            # Farmers can see orders containing their products
            return self.queryset.filter(items__product__farmer=user).distinct()
        else:
            # Customers can only see their own orders
            return self.queryset.filter(customer=user)
    
    def perform_create(self, serializer):
        with transaction.atomic():
            order = serializer.save(customer=self.request.user)
            
            # Calculate totals
            order.calculate_totals()
            
            # Handle payment based on payment method
            if order.payment_method != 'cash_on_delivery':
                self._create_pending_payment(order)
    
    def _create_pending_payment(self, order):
        """Create a pending payment for non-COD orders"""
        payment = Payment.objects.create(
            order=order,
            amount=order.total_amount,
            payment_method=order.payment_method,
            status='pending'
        )
    
    @action(detail=True, methods=['post'])
    def cancel(self, request, pk=None):
        """Cancel an order"""
        order = self.get_object()
        
        if not order.can_be_cancelled:
            return Response(
                {'error': 'This order cannot be cancelled'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        reason = request.data.get('reason', '')
        success = order.cancel_order(reason)
        
        if success:
            return Response({'message': 'Order cancelled successfully'})
        else:
            return Response(
                {'error': 'Failed to cancel order'},
                status=status.HTTP_400_BAD_REQUEST
            )
    
    @action(detail=True, methods=['post'])
    def confirm_payment(self, request, pk=None):
        """Confirm payment for an order (Admin/Farmer)"""
        order = self.get_object()
        
        # Check permission
        if not (request.user.is_staff or order.items.filter(product__farmer=request.user).exists()):
            return Response(
                {'error': 'You do not have permission to confirm payments for this order'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        order.mark_as_paid()
        
        return Response({'message': 'Payment confirmed successfully'})
    
    @action(detail=False, methods=['get'])
    def my_orders(self, request):
        """Get current user's orders"""
        orders = self.get_queryset().filter(customer=request.user)
        page = self.paginate_queryset(orders)
        if page is not None:
            serializer = self.get_serializer(page, many=True)
            return self.get_paginated_response(serializer.data)
        
        serializer = self.get_serializer(orders, many=True)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'])
    def farmer_orders(self, request):
        """Get orders for farmer's products"""
        if not request.user.is_farmer:
            return Response(
                {'error': 'Only farmers can access this endpoint'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        orders = self.get_queryset().filter(
            items__product__farmer=request.user
        ).distinct()
        
        page = self.paginate_queryset(orders)
        if page is not None:
            serializer = self.get_serializer(page, many=True)
            return self.get_paginated_response(serializer.data)
        
        serializer = self.get_serializer(orders, many=True)
        return Response(serializer.data)
    
    @action(detail=True, methods=['get'])
    def payment_details(self, request, pk=None):
        """Get payment details for an order"""
        order = self.get_object()
        
        try:
            payment = order.payment
            serializer = PaymentSerializer(payment)
            return Response(serializer.data)
        except Payment.DoesNotExist:
            return Response(
                {'error': 'No payment found for this order'},
                status=status.HTTP_404_NOT_FOUND
            )


class CheckoutView(APIView):
    """
    Checkout process
    """
    permission_classes = [permissions.IsAuthenticated, IsCustomer]
    
    @transaction.atomic
    def post(self, request):
        serializer = CheckoutSerializer(data=request.data, context={'request': request})
        
        if serializer.is_valid():
            try:
                order = serializer.save()
                
                return Response({
                    'message': 'Order created successfully',
                    'order_number': order.order_number,
                    'total_amount': order.total_amount,
                    'payment_method': order.payment_method,
                    'next_steps': self._get_next_steps(order)
                })
            
            except Exception as e:
                return Response(
                    {'error': f'Checkout failed: {str(e)}'},
                    status=status.HTTP_400_BAD_REQUEST
                )
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    def _get_next_steps(self, order):
        """Get next steps based on payment method"""
        if order.payment_method == 'cash_on_delivery':
            return {
                'message': 'Order confirmed. Pay when you receive your order.',
                'actions': ['wait_for_confirmation', 'track_order']
            }
        else:
            return {
                'message': 'Please complete your payment',
                'actions': ['make_payment', 'track_payment']
            }


class PaymentViewSet(ModelViewSet):  # Changed from TransactionViewSet to PaymentViewSet
    """
    Payment management
    """
    queryset = Payment.objects.select_related('order')
    serializer_class = PaymentSerializer
    permission_classes = [permissions.IsAuthenticated]
    filter_backends = [DjangoFilterBackend, filters.OrderingFilter]
    filterset_fields = ['status', 'payment_method']
    ordering_fields = ['created_at', 'amount']
    ordering = ['-created_at']
    
    def get_queryset(self):
        user = self.request.user
        
        if user.is_staff:
            return self.queryset.all()
        else:
            return self.queryset.filter(order__customer=user)
    
    @action(detail=True, methods=['post'])
    def mark_as_paid(self, request, pk=None):
        """Mark payment as paid"""
        payment = self.get_object()
        payment.mark_as_paid()
        return Response({'message': 'Payment marked as paid'})
    
    @action(detail=True, methods=['post'])
    def mark_as_failed(self, request, pk=None):
        """Mark payment as failed"""
        payment = self.get_object()
        payment.mark_as_failed()
        return Response({'message': 'Payment marked as failed'})
    
    @action(detail=True, methods=['post'])
    def process_payment(self, request, pk=None):
        """Process payment with gateway response"""
        payment = self.get_object()
        gateway_response = request.data.get('gateway_response', {})
        
        try:
            if request.data.get('status') == 'paid':
                payment.mark_as_paid(gateway_response)
            elif request.data.get('status') == 'failed':
                payment.mark_as_failed(gateway_response)
            else:
                return Response(
                    {'error': 'Invalid payment status'},
                    status=status.HTTP_400_BAD_REQUEST
                )
            
            return Response({
                'message': f'Payment {payment.status} successfully',
                'payment_status': payment.status
            })
            
        except Exception as e:
            return Response(
                {'error': f'Payment processing failed: {str(e)}'},
                status=status.HTTP_400_BAD_REQUEST
            )


class DeliveryViewSet(ModelViewSet):
    """
    Delivery management
    """
    queryset = Delivery.objects.select_related('order', 'driver')
    serializer_class = DeliverySerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        user = self.request.user
        
        if user.is_staff:
            return self.queryset.all()
        elif hasattr(user, 'is_driver') and user.is_driver:
            return self.queryset.filter(driver=user)
        else:
            return self.queryset.filter(order__customer=user)
    
    @action(detail=True, methods=['post'])
    def update_location(self, request, pk=None):
        """Update delivery current location (Driver only)"""
        delivery = self.get_object()
        
        # Check if user is the assigned driver
        if delivery.driver != request.user:
            return Response(
                {'error': 'You are not assigned to this delivery'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        location = request.data.get('location')
        if not location:
            return Response(
                {'error': 'Location is required'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        delivery.current_location = location
        delivery.save()
        
        return Response({
            'message': 'Location updated successfully',
            'current_location': delivery.current_location
        })
    
    @action(detail=True, methods=['post'])
    def mark_delivered(self, request, pk=None):
        """Mark delivery as delivered (Driver only)"""
        delivery = self.get_object()
        
        # Check if user is the assigned driver
        if delivery.driver != request.user:
            return Response(
                {'error': 'You are not assigned to this delivery'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        recipient_name = request.data.get('recipient_name')
        delivery_notes = request.data.get('delivery_notes')
        
        delivery.mark_as_delivered(
            recipient_name=recipient_name,
            notes=delivery_notes
        )
        
        return Response({'message': 'Delivery marked as completed'})


class OrderAnalyticsView(APIView):
    """
    Order analytics for farmers and admin
    """
    permission_classes = [permissions.IsAuthenticated]
    
    def get(self, request):
        user = request.user
        time_range = request.query_params.get('time_range', 'month')  # day, week, month, year
        
        # Calculate date range
        now = timezone.now()
        if time_range == 'day':
            start_date = now - timezone.timedelta(days=1)
        elif time_range == 'week':
            start_date = now - timezone.timedelta(weeks=1)
        elif time_range == 'year':
            start_date = now - timezone.timedelta(days=365)
        else:  # month
            start_date = now - timezone.timedelta(days=30)
        
        if user.is_staff:
            # Admin analytics
            orders = Order.objects.filter(ordered_at__gte=start_date)
            farmer_orders = OrderItem.objects.filter(
                order__ordered_at__gte=start_date
            )
        elif user.is_farmer:
            # Farmer analytics
            orders = Order.objects.filter(
                items__product__farmer=user,
                ordered_at__gte=start_date
            ).distinct()
            farmer_orders = OrderItem.objects.filter(
                product__farmer=user,
                order__ordered_at__gte=start_date
            )
        else:
            # Customer analytics
            orders = Order.objects.filter(
                customer=user,
                ordered_at__gte=start_date
            )
            farmer_orders = OrderItem.objects.filter(
                order__customer=user,
                order__ordered_at__gte=start_date
            )
        
        analytics = {
            'time_range': time_range,
            'total_orders': orders.count(),
            'total_revenue': orders.aggregate(total=Sum('total_amount'))['total'] or 0,
            'average_order_value': orders.aggregate(avg=Avg('total_amount'))['avg'] or 0,
            'orders_by_status': dict(orders.values_list('status').annotate(count=Count('id'))),
            'payment_methods': dict(orders.values_list('payment_method').annotate(count=Count('id'))),
            'top_products': farmer_orders.values(
                'product__name'
            ).annotate(
                total_sold=Sum('quantity'),
                revenue=Sum(F('unit_price') * F('quantity'))
            ).order_by('-total_sold')[:5]
        }
        
        return Response(analytics)


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated, IsCustomer])
def create_order_from_cart(request):
    """
    Create order from shopping cart
    """
    # This would integrate with your cart system
    # For now, it's a placeholder for cart integration
    return Response({
        'message': 'Cart integration endpoint - implement based on your cart system'
    })