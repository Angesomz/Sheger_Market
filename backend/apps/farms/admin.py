from django.contrib import admin
from django.utils.html import format_html
from django.utils.translation import gettext_lazy as _

from .models import Farm, FarmImage


class FarmImageInline(admin.TabularInline):
    model = FarmImage
    extra = 1
    readonly_fields = ('preview_image',)
    
    def preview_image(self, obj):
        if obj.image:
            return format_html('<img src="{}" width="50" height="50" style="object-fit: cover;" />', obj.image.url)
        return _("No Image")
    preview_image.short_description = _('Preview')


@admin.register(Farm)
class FarmAdmin(admin.ModelAdmin):
    list_display = ('name', 'get_farmer', 'get_location', 'contact_phone', 'is_verified', 'is_active', 'get_total_products', 'created_at')
    list_filter = ('is_verified', 'is_active', 'created_at', 'farm_type')
    search_fields = ('name', 'farmer__username', 'description', 'contact_phone')
    readonly_fields = ('created_at', 'updated_at', 'get_total_products', 'full_address_display')
    inlines = [FarmImageInline]
    list_editable = ('is_verified', 'is_active')
    list_per_page = 25
    
    fieldsets = (
        (_('Basic Information'), {
            'fields': ('name', 'farmer', 'description', 'farm_type', 'certification')
        }),
        (_('Location & Contact'), {
            'fields': ('sub_city', 'woreda', 'kebele', 'house_number', 'latitude', 'longitude', 'full_address_display', 'contact_phone', 'contact_email', 'website')
        }),
        (_('Farm Specifications'), {
            'fields': ('total_area', 'cultivated_area', 'established_date')
        }),
        (_('Verification & Status'), {
            'fields': ('is_verified', 'is_active', 'verification_date')
        }),
        (_('Statistics'), {
            'fields': ('get_total_products', 'total_orders', 'average_rating', 'utilization_rate_display'),
            'classes': ('collapse',)
        }),
        (_('Timestamps'), {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
    
    def get_farmer(self, obj):
        return obj.farmer.username if obj.farmer else _("No Farmer")
    get_farmer.short_description = _('Farmer')
    
    def get_location(self, obj):
        return obj.sub_city if obj.sub_city else _("No Location")
    get_location.short_description = _('Location')
    
    def get_total_products(self, obj):
        return obj.products.count()
    get_total_products.short_description = _('Products Count')
    
    def full_address_display(self, obj):
        return obj.full_address
    full_address_display.short_description = _('Full Address')
    
    def utilization_rate_display(self, obj):
        return f"{obj.utilization_rate:.1f}%"
    utilization_rate_display.short_description = _('Land Utilization Rate')
    
    def get_queryset(self, request):
        return super().get_queryset(request).select_related('farmer')


@admin.register(FarmImage)
class FarmImageAdmin(admin.ModelAdmin):
    list_display = ('farm', 'preview_image', 'is_primary', 'order', 'created_at')
    list_filter = ('is_primary', 'created_at')
    search_fields = ('farm__name', 'caption')
    readonly_fields = ('created_at', 'preview_image')
    list_editable = ('is_primary', 'order')
    
    def preview_image(self, obj):
        if obj.image:
            return format_html('<img src="{}" width="50" height="50" style="object-fit: cover;" />', obj.image.url)
        return _("No Image")
    preview_image.short_description = _('Preview')