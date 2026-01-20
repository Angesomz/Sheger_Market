from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from django.utils.html import format_html
from django.utils.translation import gettext_lazy as _

from .models import User  # Only import User since Profile doesn't exist


class CustomUserAdmin(UserAdmin):
    list_display = ('username', 'email', 'phone_number', 'user_type', 'is_verified', 'is_active', 'date_joined')
    list_filter = ('user_type', 'is_verified', 'is_active', 'is_staff', 'is_superuser', 'date_joined')
    search_fields = ('username', 'email', 'phone_number', 'first_name', 'last_name')
    ordering = ('-date_joined',)
    readonly_fields = ('created_at', 'updated_at', 'last_login', 'email_verified_at', 'phone_verified_at')
    
    fieldsets = (
        (None, {'fields': ('username', 'password')}),
        (_('Personal Info'), {
            'fields': (
                'first_name', 'last_name', 'email', 'phone_number',
                'profile_picture', 'date_of_birth', 'gender'
            )
        }),
        (_('Location'), {
            'fields': ('sub_city', 'woreda', 'house_number'),
            'classes': ('collapse',)
        }),
        (_('Permissions'), {
            'fields': ('user_type', 'is_verified', 'is_active', 'is_staff', 'is_superuser', 'groups', 'user_permissions')
        }),
        (_('Preferences'), {
            'fields': ('language_preference', 'notification_enabled'),
            'classes': ('collapse',)
        }),
        (_('Important Dates'), {
            'fields': ('last_login', 'email_verified_at', 'phone_verified_at', 'created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
    
    add_fieldsets = (
        (None, {
            'classes': ('wide',),
            'fields': (
                'username', 'email', 'phone_number', 'password1', 'password2',
                'user_type', 'is_active', 'is_staff'
            )
        }),
    )
    
    def get_full_name(self, obj):
        return f"{obj.first_name} {obj.last_name}".strip() or _("Not provided")
    get_full_name.short_description = _('Full Name')


admin.site.register(User, CustomUserAdmin)