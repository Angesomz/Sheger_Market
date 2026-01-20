from rest_framework import serializers
from django.core.validators import MinValueValidator
from django.db import transaction
from .models import Order, OrderItem, Payment, Delivery  # Changed Transaction to Payment
from apps.products.models import Product
from apps.users.models import User


class OrderItemSerializer(serializers.ModelSerializer):
    product_name = serializers.ReadOnlyField(source='product.name')
    product_image = serializers.SerializerMethodField()
    farmer_name = serializers.ReadOnlyField(source='farmer.get_display_name')
    
    class Meta:
        model = OrderItem
        fields = ('id', 'product', 'product_name', 'product_image', 'farmer', 'farmer_name',
                 'quantity', 'unit_price', 'total_price', 'created_at')
        read_only_fields = ('id', 'product_name', 'farmer_name', 'unit_price', 
                           'total_price', 'created_at')
    
    def get_product_image(self, obj):
        """Get primary product image URL"""
        if obj.product and hasattr(obj.product, 'main_image') and obj.product.main_image:
            return obj.product.main_image.url
        return None


class PaymentSerializer(serializers.ModelSerializer):  # Changed from TransactionSerializer
    order_number = serializers.ReadOnlyField(source='order.order_number')
    customer_name = serializers.ReadOnlyField(source='order.customer.get_display_name')
    payment_method_display = serializers.ReadOnlyField(source='get_payment_method_display')
    status_display = serializers.ReadOnlyField(source='get_status_display')
    
    class Meta:
        model = Payment
        fields = ('id', 'transaction_id', 'order', 'order_number', 'customer_name',
                 'amount', 'payment_method', 'payment_method_display', 'payment_gateway',
                 'status', 'status_display', 'gateway_response', 'created_at', 
                 'updated_at', 'paid_at', 'failed_at')
        read_only_fields = ('id', 'transaction_id', 'order_number', 'customer_name',
                           'payment_method_display', 'status_display', 'created_at', 
                           'updated_at', 'paid_at', 'failed_at')


class DeliverySerializer(serializers.ModelSerializer):
    order_number = serializers.ReadOnlyField(source='order.order_number')
    customer_name = serializers.ReadOnlyField(source='order.customer.get_display_name')
    customer_phone = serializers.ReadOnlyField(source='order.customer_phone')
    delivery_address = serializers.ReadOnlyField(source='order.formatted_delivery_address')
    driver_name = serializers.ReadOnlyField(source='driver.get_display_name')
    delivery_status_display = serializers.ReadOnlyField(source='get_delivery_status_display')
    
    class Meta:
        model = Delivery
        fields = ('id', 'order', 'order_number', 'customer_name', 'customer_phone',
                 'delivery_address', 'driver', 'driver_name', 'estimated_delivery_time',
                 'actual_delivery_time', 'delivery_status', 'delivery_status_display',
                 'tracking_number', 'current_location', 'recipient_name',
                 'recipient_signature', 'delivery_photo', 'delivery_notes',
                 'created_at', 'updated_at')
        read_only_fields = ('id', 'order_number', 'customer_name', 'customer_phone',
                           'delivery_address', 'created_at', 'updated_at')


class OrderCreateSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, write_only=True)
    
    class Meta:
        model = Order
        fields = ('id', 'items', 'payment_method', 'delivery_address', 'delivery_city',
                 'delivery_sub_city', 'delivery_woreda', 'delivery_instructions', 
                 'preferred_delivery_date', 'preferred_delivery_time', 'customer_phone', 
                 'customer_email', 'notes')
        read_only_fields = ('id',)
    
    def validate(self, attrs):
        # Validate that there are items in the order
        if not attrs.get('items'):
            raise serializers.ValidationError("Order must contain at least one item")
        
        # Validate stock availability
        for item_data in attrs['items']:
            product = item_data['product']
            quantity = item_data['quantity']
            
            if quantity > product.stock_quantity:
                raise serializers.ValidationError(
                    f"Not enough stock for {product.name}. Available: {product.stock_quantity}"
                )
        
        return attrs
    
    @transaction.atomic
    def create(self, validated_data):
        items_data = validated_data.pop('items')
        customer = self.context['request'].user
        
        # Calculate order totals
        subtotal = 0
        order_items = []
        
        for item_data in items_data:
            product = item_data['product']
            quantity = item_data['quantity']
            unit_price = product.price
            
            total_price = quantity * unit_price
            subtotal += total_price
            
            order_items.append(OrderItem(
                product=product,
                farmer=product.farm.owner,  # Assuming product has farm with owner
                quantity=quantity,
                unit_price=unit_price,
                total_price=total_price,
                product_name=product.name,
                product_description=product.description,
                farmer_name=product.farm.owner.get_display_name() if product.farm else "Unknown Farmer"
            ))
        
        # Calculate delivery fee (simplified - you can make this more complex)
        delivery_fee = 50  # Fixed delivery fee for now
        tax_amount = subtotal * 0.15  # 15% tax
        total_amount = subtotal + delivery_fee + tax_amount
        
        # Create order
        order = Order.objects.create(
            customer=customer,
            subtotal=subtotal,
            delivery_fee=delivery_fee,
            tax_amount=tax_amount,
            total_amount=total_amount,
            customer_phone=validated_data.get('customer_phone', customer.phone_number),
            customer_email=validated_data.get('customer_email', customer.email),
            **{k: v for k, v in validated_data.items() if k != 'items'}
        )
        
        # Create order items
        for order_item in order_items:
            order_item.order = order
            order_item.save()
            
            # Update product stock
            product = order_item.product
            product.stock_quantity -= order_item.quantity
            product.save()
        
        return order


class OrderSerializer(serializers.ModelSerializer):
    customer_name = serializers.ReadOnlyField(source='customer.get_display_name')
    items_count = serializers.ReadOnlyField(source='items.count')
    status_display = serializers.ReadOnlyField(source='get_status_display')
    payment_status_display = serializers.ReadOnlyField(source='get_payment_status_display')
    payment_method_display = serializers.ReadOnlyField(source='get_payment_method_display')
    formatted_delivery_address = serializers.ReadOnlyField()
    
    class Meta:
        model = Order
        fields = ('id', 'order_number', 'customer', 'customer_name', 'status', 
                 'status_display', 'payment_status', 'payment_status_display',
                 'payment_method', 'payment_method_display', 'total_amount', 
                 'items_count', 'ordered_at', 'formatted_delivery_address')
        read_only_fields = ('id', 'order_number', 'customer', 'customer_name', 
                           'status_display', 'payment_status_display', 
                           'payment_method_display', 'items_count', 'ordered_at',
                           'formatted_delivery_address')


class OrderDetailSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)
    payment = PaymentSerializer(read_only=True)  # Changed from transactions to payment
    delivery = DeliverySerializer(read_only=True)
    customer_name = serializers.ReadOnlyField(source='customer.get_display_name')
    status_display = serializers.ReadOnlyField(source='get_status_display')
    payment_status_display = serializers.ReadOnlyField(source='get_payment_status_display')
    payment_method_display = serializers.ReadOnlyField(source='get_payment_method_display')
    formatted_delivery_address = serializers.ReadOnlyField()
    
    class Meta:
        model = Order
        fields = ('id', 'order_number', 'customer', 'customer_name', 'customer_phone',
                 'customer_email', 'status', 'status_display', 'payment_status',
                 'payment_status_display', 'payment_method', 'payment_method_display',
                 'subtotal', 'delivery_fee', 'tax_amount', 'discount_amount', 'total_amount', 
                 'items', 'payment', 'delivery', 'delivery_address', 'delivery_city',
                 'delivery_sub_city', 'delivery_woreda', 'formatted_delivery_address',
                 'delivery_instructions', 'preferred_delivery_date', 'preferred_delivery_time', 
                 'ordered_at', 'confirmed_at', 'processed_at', 'ready_for_pickup_at',
                 'out_for_delivery_at', 'delivered_at', 'cancelled_at', 'notes', 
                 'cancellation_reason', 'internal_notes')
        read_only_fields = ('id', 'order_number', 'customer', 'customer_name', 
                           'ordered_at', 'confirmed_at', 'processed_at', 'ready_for_pickup_at',
                           'out_for_delivery_at', 'delivered_at', 'cancelled_at')


class CartItemSerializer(serializers.Serializer):
    product_id = serializers.IntegerField()
    quantity = serializers.IntegerField(min_value=1)
    
    def validate_product_id(self, value):
        try:
            product = Product.objects.get(pk=value, is_available=True)
            if product.stock_quantity == 0:
                raise serializers.ValidationError("Product is out of stock")
            return value
        except Product.DoesNotExist:
            raise serializers.ValidationError("Product not found")


class CartSerializer(serializers.Serializer):
    items = CartItemSerializer(many=True)


class CheckoutSerializer(serializers.Serializer):
    items = CartItemSerializer(many=True)
    payment_method = serializers.ChoiceField(choices=Order.PAYMENT_METHOD_CHOICES)
    delivery_address = serializers.CharField(required=False)
    delivery_city = serializers.CharField(required=False, default='Addis Ababa')
    delivery_sub_city = serializers.CharField(required=False, allow_blank=True)
    delivery_woreda = serializers.CharField(required=False, allow_blank=True)
    delivery_instructions = serializers.CharField(required=False, allow_blank=True)
    preferred_delivery_date = serializers.DateField(required=False)
    preferred_delivery_time = serializers.TimeField(required=False)
    customer_phone = serializers.CharField(required=False)
    customer_email = serializers.EmailField(required=False)
    notes = serializers.CharField(required=False, allow_blank=True)
    
    def validate(self, attrs):
        user = self.context['request'].user
        
        # Set default values if not provided
        if not attrs.get('delivery_address'):
            attrs['delivery_address'] = user.get_address()
        if not attrs.get('customer_phone'):
            attrs['customer_phone'] = user.phone_number
        if not attrs.get('customer_email') and user.email:
            attrs['customer_email'] = user.email
        
        # Validate items
        if not attrs.get('items'):
            raise serializers.ValidationError("Cart cannot be empty")
        
        # Validate stock and quantities
        for item in attrs['items']:
            product = Product.objects.get(pk=item['product_id'])
            quantity = item['quantity']
            
            if quantity > product.stock_quantity:
                raise serializers.ValidationError(
                    f"Not enough stock for {product.name}. Available: {product.stock_quantity}"
                )
        
        return attrs
    
    @transaction.atomic
    def create(self, validated_data):
        user = self.context['request'].user
        items_data = validated_data.pop('items')
        
        # Calculate order totals
        subtotal = 0
        order_items = []
        
        for item_data in items_data:
            product = Product.objects.get(pk=item_data['product_id'])
            quantity = item_data['quantity']
            unit_price = product.price
            total_price = quantity * unit_price
            subtotal += total_price
            
            order_items.append({
                'product': product,
                'farmer': product.farm.owner,  # Assuming product has farm with owner
                'quantity': quantity,
                'unit_price': unit_price,
                'total_price': total_price,
                'product_name': product.name,
                'product_description': product.description,
                'farmer_name': product.farm.owner.get_display_name() if product.farm else "Unknown Farmer"
            })
        
        # Calculate fees
        delivery_fee = 50  # Fixed delivery fee
        tax_amount = subtotal * 0.15  # 15% tax
        total_amount = subtotal + delivery_fee + tax_amount
        
        # Create order
        order = Order.objects.create(
            customer=user,
            subtotal=subtotal,
            delivery_fee=delivery_fee,
            tax_amount=tax_amount,
            total_amount=total_amount,
            **validated_data
        )
        
        # Create order items and update stock
        for item_data in order_items:
            OrderItem.objects.create(order=order, **item_data)
            
            # Update product stock
            product = item_data['product']
            product.stock_quantity -= item_data['quantity']
            product.save()
        
        return order