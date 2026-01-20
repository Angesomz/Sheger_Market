from django.db import models
from django.core.validators import MinValueValidator
from django.utils import timezone
from django.utils.translation import gettext_lazy as _
from django.conf import settings
import uuid


class Order(models.Model):
    """
    Order model for customer purchases with enhanced features
    """
    STATUS_CHOICES = (
        ('pending', _('Pending')),
        ('confirmed', _('Confirmed')),
        ('processing', _('Processing')),
        ('ready_for_pickup', _('Ready for Pickup')),
        ('out_for_delivery', _('Out for Delivery')),
        ('delivered', _('Delivered')),
        ('cancelled', _('Cancelled')),
        ('refunded', _('Refunded')),
    )

    PAYMENT_METHOD_CHOICES = (
        ('cash_on_delivery', _('Cash on Delivery')),
        ('bank_transfer', _('Bank Transfer')),
        ('mobile_money', _('Mobile Money')),
        ('card', _('Credit/Debit Card')),
    )

    PAYMENT_STATUS_CHOICES = (
        ('pending', _('Pending')),
        ('paid', _('Paid')),
        ('failed', _('Failed')),
        ('refunded', _('Refunded')),
        ('partially_refunded', _('Partially Refunded')),
    )

    # Order identification
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    order_number = models.CharField(_('order number'), max_length=20, unique=True)
    customer = models.ForeignKey(
        settings.AUTH_USER_MODEL, 
        on_delete=models.CASCADE, 
        related_name='orders',
        limit_choices_to={'user_type': 'customer'},
        verbose_name=_('customer')
    )
    
    # Order details
    status = models.CharField(
        _('status'), 
        max_length=20, 
        choices=STATUS_CHOICES, 
        default='pending'
    )
    payment_method = models.CharField(
        _('payment method'), 
        max_length=20, 
        choices=PAYMENT_METHOD_CHOICES, 
        default='cash_on_delivery'
    )
    payment_status = models.CharField(
        _('payment status'), 
        max_length=20, 
        choices=PAYMENT_STATUS_CHOICES, 
        default='pending'
    )
    
    # Pricing
    subtotal = models.DecimalField(
        _('subtotal'), 
        max_digits=10, 
        decimal_places=2, 
        validators=[MinValueValidator(0)]
    )
    delivery_fee = models.DecimalField(
        _('delivery fee'), 
        max_digits=10, 
        decimal_places=2, 
        default=0, 
        validators=[MinValueValidator(0)]
    )
    tax_amount = models.DecimalField(
        _('tax amount'), 
        max_digits=10, 
        decimal_places=2, 
        default=0, 
        validators=[MinValueValidator(0)]
    )
    discount_amount = models.DecimalField(
        _('discount amount'), 
        max_digits=10, 
        decimal_places=2, 
        default=0, 
        validators=[MinValueValidator(0)]
    )
    total_amount = models.DecimalField(
        _('total amount'), 
        max_digits=10, 
        decimal_places=2, 
        validators=[MinValueValidator(0)]
    )
    
    # Delivery information
    delivery_address = models.TextField(_('delivery address'))
    delivery_city = models.CharField(_('delivery city'), max_length=100, default='Addis Ababa')
    delivery_sub_city = models.CharField(_('delivery sub-city'), max_length=100, blank=True, null=True)
    delivery_woreda = models.CharField(_('delivery woreda'), max_length=10, blank=True, null=True)
    delivery_instructions = models.TextField(_('delivery instructions'), blank=True, null=True)
    preferred_delivery_date = models.DateField(_('preferred delivery date'), blank=True, null=True)
    preferred_delivery_time = models.TimeField(_('preferred delivery time'), blank=True, null=True)
    
    # Contact information
    customer_phone = models.CharField(_('customer phone'), max_length=15)
    customer_email = models.EmailField(_('customer email'), blank=True, null=True)
    
    # Timestamps
    ordered_at = models.DateTimeField(_('ordered at'), auto_now_add=True)
    confirmed_at = models.DateTimeField(_('confirmed at'), blank=True, null=True)
    processed_at = models.DateTimeField(_('processed at'), blank=True, null=True)
    ready_for_pickup_at = models.DateTimeField(_('ready for pickup at'), blank=True, null=True)
    out_for_delivery_at = models.DateTimeField(_('out for delivery at'), blank=True, null=True)
    delivered_at = models.DateTimeField(_('delivered at'), blank=True, null=True)
    cancelled_at = models.DateTimeField(_('cancelled at'), blank=True, null=True)
    updated_at = models.DateTimeField(_('updated at'), auto_now=True)
    
    # Additional fields
    notes = models.TextField(
        _('notes'), 
        blank=True, 
        null=True, 
        help_text=_("Additional order notes")
    )
    cancellation_reason = models.TextField(
        _('cancellation reason'), 
        blank=True, 
        null=True
    )
    internal_notes = models.TextField(
        _('internal notes'), 
        blank=True, 
        null=True,
        help_text=_("Notes for internal use only")
    )

    class Meta:
        db_table = 'orders'
        verbose_name = _('Order')
        verbose_name_plural = _('Orders')
        ordering = ['-ordered_at']
        indexes = [
            models.Index(fields=['customer']),
            models.Index(fields=['status']),
            models.Index(fields=['payment_status']),
            models.Index(fields=['payment_method']),
            models.Index(fields=['ordered_at']),
            models.Index(fields=['order_number']),
            models.Index(fields=['delivery_city']),
        ]

    def __str__(self):
        return f"Order #{self.order_number} - {self.customer.username}"

    def save(self, *args, **kwargs):
        # Generate order number if not set
        if not self.order_number:
            self.order_number = self.generate_order_number()
        
        # Update timestamps based on status changes
        now = timezone.now()
        if self.status == 'confirmed' and not self.confirmed_at:
            self.confirmed_at = now
        elif self.status == 'processing' and not self.processed_at:
            self.processed_at = now
        elif self.status == 'ready_for_pickup' and not self.ready_for_pickup_at:
            self.ready_for_pickup_at = now
        elif self.status == 'out_for_delivery' and not self.out_for_delivery_at:
            self.out_for_delivery_at = now
        elif self.status == 'delivered' and not self.delivered_at:
            self.delivered_at = now
        elif self.status == 'cancelled' and not self.cancelled_at:
            self.cancelled_at = now
        
        # Auto-calculate total if not set
        if not self.total_amount or kwargs.get('force_recalculate', False):
            self.calculate_totals()
        
        super().save(*args, **kwargs)

    def generate_order_number(self):
        """Generate unique order number"""
        timestamp = timezone.now().strftime('%Y%m%d%H%M%S')
        random_suffix = str(uuid.uuid4().int)[:6]
        return f"SHG{timestamp}{random_suffix}"

    @property
    def can_be_cancelled(self):
        """Check if order can be cancelled"""
        return self.status in ['pending', 'confirmed', 'processing']

    @property
    def is_delivered(self):
        return self.status == 'delivered'

    @property
    def is_paid(self):
        return self.payment_status == 'paid'

    @property
    def items_count(self):
        return self.items.count()

    @property
    def delivery_duration(self):
        """Calculate actual delivery time if delivered"""
        if self.delivered_at and self.ordered_at:
            return self.delivered_at - self.ordered_at
        return None

    @property
    def formatted_delivery_address(self):
        """Get formatted delivery address"""
        parts = []
        if self.delivery_sub_city:
            parts.append(self.delivery_sub_city)
        if self.delivery_woreda:
            parts.append(f"Woreda {self.delivery_woreda}")
        if self.delivery_address:
            parts.append(self.delivery_address)
        return ", ".join(parts) if parts else self.delivery_address

    def calculate_totals(self):
        """Calculate order totals from items"""
        self.subtotal = sum(item.total_price for item in self.items.all())
        self.total_amount = self.subtotal + self.delivery_fee + self.tax_amount - self.discount_amount
        return self.total_amount

    def mark_as_paid(self):
        """Mark order as paid"""
        self.payment_status = 'paid'
        self.save(update_fields=['payment_status', 'updated_at'])

    def cancel_order(self, reason=None):
        """Cancel order with reason"""
        if self.can_be_cancelled:
            self.status = 'cancelled'
            self.cancellation_reason = reason
            self.cancelled_at = timezone.now()
            
            # Restock products
            for item in self.items.all():
                if hasattr(item.product, 'increase_stock'):
                    item.product.increase_stock(item.quantity)
            
            self.save()
            return True
        return False

    def get_status_display_with_dates(self):
        """Get status display with relevant dates"""
        status_info = {
            'status': self.get_status_display(),
            'ordered_at': self.ordered_at,
            'confirmed_at': self.confirmed_at,
            'processed_at': self.processed_at,
            'delivered_at': self.delivered_at,
        }
        return status_info


class OrderItem(models.Model):
    """
    Individual items within an order with enhanced tracking
    """
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    order = models.ForeignKey(
        Order, 
        on_delete=models.CASCADE, 
        related_name='items',
        verbose_name=_('order')
    )
    product = models.ForeignKey(
        'products.Product', 
        on_delete=models.PROTECT, 
        related_name='order_items',
        verbose_name=_('product')
    )
    farmer = models.ForeignKey(
        settings.AUTH_USER_MODEL, 
        on_delete=models.CASCADE, 
        related_name='order_items',
        limit_choices_to={'user_type': 'farmer'},
        verbose_name=_('farmer')
    )
    
    # Item details
    quantity = models.PositiveIntegerField(
        _('quantity'), 
        validators=[MinValueValidator(1)]
    )
    unit_price = models.DecimalField(
        _('unit price'), 
        max_digits=10, 
        decimal_places=2, 
        validators=[MinValueValidator(0)]
    )
    total_price = models.DecimalField(
        _('total price'), 
        max_digits=10, 
        decimal_places=2, 
        validators=[MinValueValidator(0)]
    )
    
    # Product snapshot (to preserve details at time of order)
    product_name = models.CharField(_('product name'), max_length=200)
    product_description = models.TextField(_('product description'), blank=True, null=True)
    product_image = models.ImageField(
        _('product image'), 
        upload_to='order_snapshots/', 
        blank=True, 
        null=True
    )
    farmer_name = models.CharField(_('farmer name'), max_length=200)
    farmer_phone = models.CharField(_('farmer phone'), max_length=15, blank=True, null=True)
    
    created_at = models.DateTimeField(_('created at'), auto_now_add=True)
    updated_at = models.DateTimeField(_('updated at'), auto_now=True)

    class Meta:
        db_table = 'order_items'
        verbose_name = _('Order Item')
        verbose_name_plural = _('Order Items')
        indexes = [
            models.Index(fields=['order']),
            models.Index(fields=['product']),
            models.Index(fields=['farmer']),
            models.Index(fields=['created_at']),
        ]

    def __str__(self):
        return f"{self.quantity} x {self.product_name} - Order #{self.order.order_number}"

    def save(self, *args, **kwargs):
        # Set snapshot fields if not set
        if not self.product_name and self.product:
            self.product_name = self.product.name
        if not self.product_description and self.product:
            self.product_description = self.product.description
        if not self.product_image and self.product and self.product.main_image:
            self.product_image = self.product.main_image
        if not self.farmer_name and self.farmer:
            self.farmer_name = self.farmer.get_display_name()
        if not self.farmer_phone and self.farmer:
            self.farmer_phone = self.farmer.phone_number
        
        # Calculate total price
        self.total_price = self.quantity * self.unit_price
        
        super().save(*args, **kwargs)

    @property
    def unit_display(self):
        """Get unit display with quantity"""
        if self.product:
            return f"{self.quantity} {self.product.unit}"
        return f"{self.quantity} units"


class Payment(models.Model):
    """
    Payment model for order payments with enhanced tracking
    """
    PAYMENT_GATEWAY_CHOICES = (
        ('telebirr', _('Telebirr')),
        ('cbe', _('CBE Birr')),
        ('dashen', _('Dashen Bank')),
        ('awash', _('Awash Bank')),
        ('stripe', _('Stripe')),
        ('paypal', _('PayPal')),
        ('manual', _('Manual Entry')),
    )

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    order = models.OneToOneField(
        Order,
        on_delete=models.CASCADE,
        related_name='payment',
        verbose_name=_('order')
    )
    
    # Payment details
    amount = models.DecimalField(
        _('amount'),
        max_digits=10,
        decimal_places=2,
        validators=[MinValueValidator(0)]
    )
    payment_method = models.CharField(
        _('payment method'),
        max_length=20,
        choices=Order.PAYMENT_METHOD_CHOICES
    )
    payment_gateway = models.CharField(
        _('payment gateway'),
        max_length=20,
        choices=PAYMENT_GATEWAY_CHOICES,
        blank=True,
        null=True
    )
    status = models.CharField(
        _('status'),
        max_length=20,
        choices=Order.PAYMENT_STATUS_CHOICES,
        default='pending'
    )
    
    # Transaction details
    transaction_id = models.CharField(
        _('transaction ID'),
        max_length=100,
        unique=True,
        blank=True,
        null=True
    )
    gateway_reference = models.CharField(
        _('gateway reference'),
        max_length=100,
        blank=True,
        null=True
    )
    gateway_response = models.JSONField(
        _('gateway response'),
        default=dict,
        blank=True
    )
    
    # Timestamps
    created_at = models.DateTimeField(_('created at'), auto_now_add=True)
    updated_at = models.DateTimeField(_('updated at'), auto_now=True)
    paid_at = models.DateTimeField(_('paid at'), blank=True, null=True)
    failed_at = models.DateTimeField(_('failed at'), blank=True, null=True)

    class Meta:
        db_table = 'payments'
        verbose_name = _('Payment')
        verbose_name_plural = _('Payments')
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['order']),
            models.Index(fields=['transaction_id']),
            models.Index(fields=['status']),
            models.Index(fields=['payment_method']),
            models.Index(fields=['created_at']),
        ]

    def __str__(self):
        return f"Payment for Order #{self.order.order_number} - {self.amount}"

    def save(self, *args, **kwargs):
        # Generate transaction ID if not set
        if not self.transaction_id:
            self.transaction_id = self.generate_transaction_id()
        
        # Update timestamps based on status changes
        now = timezone.now()
        if self.status == 'paid' and not self.paid_at:
            self.paid_at = now
            # Update order payment status
            self.order.mark_as_paid()
        elif self.status == 'failed' and not self.failed_at:
            self.failed_at = now
        
        super().save(*args, **kwargs)

    def generate_transaction_id(self):
        """Generate unique transaction ID"""
        timestamp = timezone.now().strftime('%Y%m%d%H%M%S')
        random_suffix = str(uuid.uuid4().int)[:8]
        return f"TXN{timestamp}{random_suffix}"

    def mark_as_paid(self, gateway_response=None):
        """Mark payment as successful"""
        self.status = 'paid'
        self.paid_at = timezone.now()
        if gateway_response:
            self.gateway_response = gateway_response
        self.save()

    def mark_as_failed(self, gateway_response=None):
        """Mark payment as failed"""
        self.status = 'failed'
        self.failed_at = timezone.now()
        if gateway_response:
            self.gateway_response = gateway_response
        self.save()

    def mark_as_refunded(self, gateway_response=None):
        """Mark payment as refunded"""
        self.status = 'refunded'
        if gateway_response:
            self.gateway_response = gateway_response
        self.save()

    @property
    def is_successful(self):
        return self.status == 'paid'

    @property
    def can_be_refunded(self):
        return self.status == 'paid' and self.paid_at

    @property
    def payment_duration(self):
        """Calculate payment processing duration"""
        if self.paid_at and self.created_at:
            return self.paid_at - self.created_at
        return None


class Delivery(models.Model):
    """
    Delivery information for orders with enhanced tracking
    """
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    order = models.OneToOneField(
        Order, 
        on_delete=models.CASCADE, 
        related_name='delivery',
        verbose_name=_('order')
    )
    driver = models.ForeignKey(
        settings.AUTH_USER_MODEL, 
        on_delete=models.SET_NULL, 
        null=True, 
        blank=True,
        limit_choices_to={'user_type': 'driver'},
        verbose_name=_('driver')
    )
    
    # Delivery details
    estimated_delivery_time = models.DateTimeField(_('estimated delivery time'))
    actual_delivery_time = models.DateTimeField(_('actual delivery time'), blank=True, null=True)
    delivery_status = models.CharField(
        _('delivery status'), 
        max_length=20, 
        choices=Order.STATUS_CHOICES, 
        default='pending'
    )
    
    # Tracking
    tracking_number = models.CharField(
        _('tracking number'), 
        max_length=50, 
        unique=True, 
        blank=True, 
        null=True
    )
    current_location = models.CharField(
        _('current location'), 
        max_length=200, 
        blank=True, 
        null=True
    )
    delivery_route = models.JSONField(
        _('delivery route'),
        default=dict,
        blank=True
    )
    
    # Delivery proof
    recipient_name = models.CharField(_('recipient name'), max_length=200, blank=True, null=True)
    recipient_signature = models.ImageField(
        _('recipient signature'), 
        upload_to='delivery/signatures/%Y/%m/%d/', 
        blank=True, 
        null=True
    )
    delivery_photo = models.ImageField(
        _('delivery photo'), 
        upload_to='delivery/photos/%Y/%m/%d/', 
        blank=True, 
        null=True
    )
    delivery_notes = models.TextField(_('delivery notes'), blank=True, null=True)
    
    created_at = models.DateTimeField(_('created at'), auto_now_add=True)
    updated_at = models.DateTimeField(_('updated at'), auto_now=True)

    class Meta:
        db_table = 'deliveries'
        verbose_name = _('Delivery')
        verbose_name_plural = _('Deliveries')
        indexes = [
            models.Index(fields=['order']),
            models.Index(fields=['driver']),
            models.Index(fields=['delivery_status']),
            models.Index(fields=['tracking_number']),
            models.Index(fields=['estimated_delivery_time']),
        ]

    def __str__(self):
        return f"Delivery for Order #{self.order.order_number}"

    def save(self, *args, **kwargs):
        # Generate tracking number if not set
        if not self.tracking_number:
            self.tracking_number = self.generate_tracking_number()
        
        super().save(*args, **kwargs)

    def generate_tracking_number(self):
        """Generate unique tracking number"""
        timestamp = timezone.now().strftime('%Y%m%d%H%M%S')
        random_suffix = str(uuid.uuid4().int)[:6]
        return f"TRK{timestamp}{random_suffix}"

    @property
    def is_delivered(self):
        return self.delivery_status == 'delivered'

    @property
    def delivery_duration(self):
        """Calculate actual delivery duration"""
        if self.actual_delivery_time and self.created_at:
            return self.actual_delivery_time - self.created_at
        return None

    @property
    def is_on_time(self):
        """Check if delivery was on time"""
        if self.actual_delivery_time and self.estimated_delivery_time:
            return self.actual_delivery_time <= self.estimated_delivery_time
        return None

    def mark_as_delivered(self, recipient_name=None, signature=None, photo=None, notes=None):
        """Mark delivery as completed"""
        self.delivery_status = 'delivered'
        self.actual_delivery_time = timezone.now()
        if recipient_name:
            self.recipient_name = recipient_name
        if signature:
            self.recipient_signature = signature
        if photo:
            self.delivery_photo = photo
        if notes:
            self.delivery_notes = notes
        self.save()
        
        # Update order status
        self.order.status = 'delivered'
        self.order.delivered_at = self.actual_delivery_time
        self.order.save()