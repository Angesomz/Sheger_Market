from django.contrib import admin
from django.utils.html import format_html
from django.utils.translation import gettext_lazy as _

from .models import Product, Category, ProductImage, ProductReview, Wishlist


class ProductImageInline(admin.TabularInline):
    model = ProductImage
    extra = 1
    readonly_fields = ('preview_image',)
    
    def preview_image(self, obj):
        if obj.image:
            return format_html('<img src="{}" width="50" height="50" style="object-fit: cover;" />', obj.image.url)
        return _("No Image")
    preview_image.short_description = _('Preview')


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ('name', 'get_farmer', 'category', 'price', 'unit', 'stock_quantity', 'status_display', 'is_available_display', 'created_at')
    list_filter = ('category', 'status', 'is_active', 'is_organic', 'is_featured', 'created_at')
    search_fields = ('name', 'description', 'farmer__username', 'farmer__email')
    readonly_fields = ('created_at', 'updated_at', 'published_at', 'average_rating', 'total_reviews', 'total_sold', 'is_available_display')
    inlines = [ProductImageInline]
    list_editable = ('price', 'stock_quantity', 'unit')
    list_per_page = 25
    
    fieldsets = (
        (_('Basic Information'), {
            'fields': ('name', 'description', 'category', 'farmer')
        }),
        (_('Pricing & Inventory'), {
            'fields': ('price', 'unit_price', 'unit', 'stock_quantity', 'min_order_quantity', 'max_order_quantity')
        }),
        (_('Status & Visibility'), {
            'fields': ('status', 'is_organic', 'is_featured', 'is_active', 'is_available_display')
        }),
        (_('Statistics'), {
            'fields': ('average_rating', 'total_reviews', 'total_sold'),
            'classes': ('collapse',)
        }),
        (_('Timestamps'), {
            'fields': ('created_at', 'updated_at', 'published_at'),
            'classes': ('collapse',)
        }),
    )
    
    def get_farmer(self, obj):
        return obj.farmer.username if obj.farmer else _("No Farmer")
    get_farmer.short_description = _('Farmer')
    
    def status_display(self, obj):
        status_colors = {
            'draft': 'gray',
            'active': 'green',
            'out_of_stock': 'orange',
            'discontinued': 'red',
        }
        color = status_colors.get(obj.status, 'black')
        return format_html('<span style="color: {}; font-weight: bold;">● {}</span>', color, obj.get_status_display())
    status_display.short_description = _('Status')
    
    def is_available_display(self, obj):
        if obj.is_available:
            return format_html('<span style="color: green; font-weight: bold;">✓ {}</span>', _("Available"))
        else:
            return format_html('<span style="color: red; font-weight: bold;">✗ {}</span>', _("Not Available"))
    is_available_display.short_description = _('Availability')
    
    def get_queryset(self, request):
        return super().get_queryset(request).select_related('farmer', 'category')


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ('name', 'parent', 'is_active', 'products_count', 'created_at')
    list_filter = ('is_active', 'created_at')
    search_fields = ('name', 'description')
    readonly_fields = ('created_at', 'updated_at', 'products_count')
    list_editable = ('is_active',)
    
    def products_count(self, obj):
        return obj.products_count
    products_count.short_description = _('Products Count')


@admin.register(ProductImage)
class ProductImageAdmin(admin.ModelAdmin):
    list_display = ('get_product', 'preview_image', 'is_primary', 'order', 'created_at')
    list_filter = ('is_primary', 'created_at')
    search_fields = ('product__name', 'alt_text')
    readonly_fields = ('created_at', 'preview_image')
    list_editable = ('is_primary', 'order')
    
    def get_product(self, obj):
        return obj.product.name if obj.product else _("No Product")
    get_product.short_description = _('Product')
    
    def preview_image(self, obj):
        if obj.image:
            return format_html('<img src="{}" width="50" height="50" style="object-fit: cover;" />', obj.image.url)
        return _("No Image")
    preview_image.short_description = _('Preview')


@admin.register(ProductReview)
class ProductReviewAdmin(admin.ModelAdmin):
    list_display = ('get_product', 'get_customer', 'rating_stars', 'title', 'is_verified_purchase', 'is_active', 'created_at')
    list_filter = ('rating', 'is_verified_purchase', 'is_active', 'created_at')
    search_fields = ('product__name', 'customer__username', 'title', 'comment')
    readonly_fields = ('created_at', 'updated_at')
    list_editable = ('is_active',)
    
    def get_product(self, obj):
        return obj.product.name if obj.product else _("No Product")
    get_product.short_description = _('Product')
    
    def get_customer(self, obj):
        return obj.customer.username if obj.customer else _("No Customer")
    get_customer.short_description = _('Customer')
    
    def rating_stars(self, obj):
        stars = '★' * obj.rating + '☆' * (5 - obj.rating)
        return format_html('<span style="color: gold; font-size: 14px;">{}</span>', stars)
    rating_stars.short_description = _('Rating')


@admin.register(Wishlist)
class WishlistAdmin(admin.ModelAdmin):
    list_display = ('get_customer', 'get_product', 'created_at')
    list_filter = ('created_at',)
    search_fields = ('customer__username', 'product__name')
    readonly_fields = ('created_at',)
    
    def get_customer(self, obj):
        return obj.customer.username if obj.customer else _("No Customer")
    get_customer.short_description = _('Customer')
    
    def get_product(self, obj):
        return obj.product.name if obj.product else _("No Product")
    get_product.short_description = _('Product')