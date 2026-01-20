from django.contrib import admin
from django.utils.html import format_html
from django.utils.translation import gettext_lazy as _

from .models import Order, OrderItem, Payment, Delivery


class OrderItemInline(admin.TabularInline):
    model = OrderItem
    extra = 0
    readonly_fields = ('get_product', 'quantity', 'get_price', 'get_subtotal')  # Changed to methods
    
    def get_product(self, obj):
        return obj.product.name if obj.product else _("No Product")
    get_product.short_description = _('Product')
    
    def get_price(self, obj):
        return obj.unit_price
    get_price.short_description = _('Price')
    
    def get_subtotal(self, obj):
        return obj.total_price
    get_subtotal.short_description = _('Subtotal')


class PaymentInline(admin.StackedInline):
    model = Payment
    extra = 0
    max_num = 1
    readonly_fields = ('transaction_id', 'paid_at', 'created_at', 'updated_at')
    can_delete = False


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = ('order_number', 'get_customer', 'total_amount', 'status', 'payment_status', 'get_items_count', 'get_ordered_at')
    list_filter = ('status', 'payment_status')  # Removed created_at and updated_at
    search_fields = ('order_number', 'customer__username', 'customer__email', 'customer_phone')
    readonly_fields = ('order_number', 'get_ordered_at', 'updated_at', 'total_amount', 'get_items_count')
    inlines = [OrderItemInline, PaymentInline]
    list_editable = ('status', 'payment_status')
    list_per_page = 25
    
    fieldsets = (
        (_('Order Information'), {
            'fields': ('order_number', 'customer', 'status', 'payment_status')
        }),
        (_('Financial'), {
            'fields': ('total_amount', 'subtotal', 'delivery_fee', 'tax_amount', 'discount_amount')
        }),
        (_('Shipping Information'), {
            'fields': ('delivery_address', 'delivery_city', 'delivery_sub_city', 'delivery_woreda', 'delivery_instructions'),
            'classes': ('collapse',)
        }),
        (_('Contact Information'), {
            'fields': ('customer_phone', 'customer_email'),
            'classes': ('collapse',)
        }),
        (_('Delivery Preferences'), {
            'fields': ('preferred_delivery_date', 'preferred_delivery_time'),
            'classes': ('collapse',)
        }),
        (_('Timestamps'), {
            'fields': ('get_ordered_at', 'confirmed_at', 'processed_at', 'delivered_at', 'cancelled_at', 'updated_at'),
            'classes': ('collapse',)
        }),
        (_('Additional Information'), {
            'fields': ('notes', 'cancellation_reason', 'internal_notes'),
            'classes': ('collapse',)
        }),
    )
    
    def get_customer(self, obj):
        return obj.customer.username if obj.customer else _("No Customer")
    get_customer.short_description = _('Customer')
    
    def get_items_count(self, obj):
        return obj.items.count()
    get_items_count.short_description = _('Items Count')
    
    def get_ordered_at(self, obj):
        return obj.ordered_at
    get_ordered_at.short_description = _('Ordered At')
    
    def get_queryset(self, request):
        return super().get_queryset(request).select_related('customer')


@admin.register(OrderItem)
class OrderItemAdmin(admin.ModelAdmin):
    list_display = ('get_order', 'get_product', 'quantity', 'get_unit_price', 'get_total_price', 'created_at')
    list_filter = ('created_at',)
    search_fields = ('order__order_number', 'product__name')
    readonly_fields = ('created_at', 'get_total_price')
    
    def get_order(self, obj):
        return obj.order.order_number if obj.order else _("No Order")
    get_order.short_description = _('Order')
    
    def get_product(self, obj):
        return obj.product.name if obj.product else _("No Product")
    get_product.short_description = _('Product')
    
    def get_unit_price(self, obj):
        return obj.unit_price
    get_unit_price.short_description = _('Unit Price')
    
    def get_total_price(self, obj):
        return obj.total_price
    get_total_price.short_description = _('Total Price')
    
    def get_queryset(self, request):
        return super().get_queryset(request).select_related('order', 'product')


@admin.register(Payment)
class PaymentAdmin(admin.ModelAdmin):
    list_display = ('get_order', 'payment_method', 'amount', 'status', 'is_successful', 'created_at')
    list_filter = ('status', 'payment_method', 'created_at')
    search_fields = ('order__order_number', 'transaction_id')
    readonly_fields = ('created_at', 'updated_at', 'paid_at', 'is_successful')
    list_editable = ('status',)
    
    fieldsets = (
        (_('Payment Information'), {
            'fields': ('order', 'payment_method', 'amount', 'status')
        }),
        (_('Transaction Details'), {
            'fields': ('transaction_id', 'payment_gateway', 'gateway_response')
        }),
        (_('Timestamps'), {
            'fields': ('paid_at', 'failed_at', 'created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
    
    def get_order(self, obj):
        return obj.order.order_number if obj.order else _("No Order")
    get_order.short_description = _('Order')
    
    def is_successful(self, obj):
        return obj.is_successful
    is_successful.boolean = True
    is_successful.short_description = _('Successful')
    
    def get_queryset(self, request):
        return super().get_queryset(request).select_related('order')


@admin.register(Delivery)
class DeliveryAdmin(admin.ModelAdmin):
    list_display = ('get_order', 'get_driver', 'delivery_status', 'estimated_delivery_time', 'actual_delivery_time', 'created_at')
    list_filter = ('delivery_status', 'created_at')
    search_fields = ('order__order_number', 'driver__username', 'tracking_number')
    readonly_fields = ('created_at', 'updated_at', 'tracking_number')
    
    def get_order(self, obj):
        return obj.order.order_number if obj.order else _("No Order")
    get_order.short_description = _('Order')
    
    def get_driver(self, obj):
        return obj.driver.username if obj.driver else _("No Driver")
    get_driver.short_description = _('Driver')
    
    def get_queryset(self, request):
        return super().get_queryset(request).select_related('order', 'driver')