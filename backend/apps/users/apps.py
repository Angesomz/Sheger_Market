from django.apps import AppConfig
from django.utils.translation import gettext_lazy as _


class UsersConfig(AppConfig):
    default_auto_field = 'django.db.models.BigAutoField'
    name = 'apps.users'
    verbose_name = _('👥 Users & Authentication')
    
    def ready(self):
        """
        Import signals and perform app initialization when the app is ready.
        """
        try:
            import apps.users.signals  # noqa F401
            self._register_admin_customizations()
        except ImportError as e:
            print(f"Warning: Could not import users signals - {e}")
    
    def _register_admin_customizations(self):
        """
        Register any admin customizations for the users app.
        """
        try:
            from django.contrib import admin
            from django.contrib.auth.models import Group
            from django.contrib.auth.admin import GroupAdmin
            
            # Customize admin site text
            admin.site.site_header = _('Sheger Market Administration')
            admin.site.site_title = _('Sheger Market Admin Portal')
            admin.site.index_title = _('Dashboard & Analytics')
            
        except Exception as e:
            print(f"Warning: Could not register admin customizations - {e}")