from django.apps import AppConfig
from django.utils.translation import gettext_lazy as _
from django.conf import settings
from django.utils import timezone  # Import timezone here
import logging
import os

# Set up logger
logger = logging.getLogger(__name__)


class FarmsConfig(AppConfig):
    """
    Farms Application Configuration
    
    This class configures the farms application with custom settings,
    signal handlers, and initialization routines for farm management.
    """
    
    # Django metadata
    default_auto_field = 'django.db.models.BigAutoField'
    name = 'apps.farms'
    verbose_name = _('🏞️ Farms Management')
    
    def ready(self):
        """
        Application initialization method called when Django starts.
        
        This method:
        - Imports and connects signal handlers
        - Sets up farm verification systems
        - Initializes farm analytics and monitoring
        """
        # Only run in main process (avoid duplicate runs in development)
        if not self._is_main_process():
            return
            
        logger.info("Initializing Farms Management Application...")
        
        try:
            # Import and connect signals
            self._import_signals()
            
            # Setup farm management systems
            self._setup_farm_verification_system()
            self._setup_farm_analytics()
            
            logger.info("✅ Farms Management Application initialized successfully")
            
        except Exception as e:
            logger.error(f"❌ Failed to initialize Farms Application: {e}")
            if settings.DEBUG:
                print(f"Farms App Initialization Error: {e}")
    
    def _import_signals(self):
        """
        Import and connect signal handlers for the farms app.
        
        Signals can handle:
        - Farm creation/modification events
        - Verification status changes
        - Product count updates
        - Owner change notifications
        """
        try:
            import apps.farms.signals  # noqa F401
            logger.debug("✅ Farm signals imported successfully")
        except ImportError as e:
            # It's normal for signals to not exist yet, so we log as debug
            logger.debug(f"Farm signals not available: {e}")
    
    def _setup_farm_verification_system(self):
        """
        Initialize farm verification and quality control systems.
        
        This system handles:
        - Automated farm verification workflows
        - Document validation processes
        - Quality control checks
        - Certification tracking
        - Compliance monitoring
        """
        try:
            # Initialize verification settings with safe defaults
            self.verification_settings = {
                'auto_verify_small_farms': getattr(settings, 'AUTO_VERIFY_SMALL_FARMS', False),
                'verification_threshold': getattr(settings, 'FARM_VERIFICATION_THRESHOLD', 5),
                'required_documents': getattr(settings, 'FARM_REQUIRED_DOCUMENTS', 
                                            ['license', 'location_proof', 'quality_certificate']),
                'default_verification_status': getattr(settings, 'DEFAULT_FARM_VERIFICATION_STATUS', 'pending'),
            }
            
            # Setup verification hooks
            self._setup_verification_hooks()
            
            logger.debug("✅ Farm verification system initialized")
            
        except Exception as e:
            logger.warning(f"⚠️ Farm verification system setup incomplete: {e}")
    
    def _setup_verification_hooks(self):
        """
        Setup hooks for farm verification process.
        
        Can be extended to integrate with:
        - External verification services
        - Government APIs for license validation
        - Quality certification databases
        - Location verification services
        """
        try:
            # Placeholder for external service integrations
            # This can be expanded based on your specific needs
            
            # Example: Setup webhook endpoints for verification services
            if hasattr(settings, 'FARM_VERIFICATION_WEBHOOK_URL'):
                self._setup_verification_webhooks()
                
        except Exception as e:
            logger.debug(f"Verification hooks setup skipped: {e}")
    
    def _setup_verification_webhooks(self):
        """
        Setup webhook integrations for farm verification.
        """
        # Placeholder for webhook setup
        # This would typically involve:
        # - Registering webhook endpoints
        # - Setting up event listeners
        # - Configuring API clients
        pass
    
    def _setup_farm_analytics(self):
        """
        Initialize farm performance analytics and monitoring.
        
        Tracks:
        - Farm performance metrics
        - Product yield analytics
        - Customer satisfaction scores
        - Operational efficiency
        - Revenue tracking
        """
        try:
            self.analytics_config = {
                'track_performance': getattr(settings, 'TRACK_FARM_PERFORMANCE', True),
                'monitor_inventory': getattr(settings, 'MONITOR_FARM_INVENTORY', True),
                'calculate_ratings': getattr(settings, 'CALCULATE_FARM_RATINGS', True),
                'generate_reports': getattr(settings, 'GENERATE_FARM_REPORTS', True),
                'report_frequency': getattr(settings, 'FARM_REPORT_FREQUENCY', 'weekly'),
            }
            
            # Initialize analytics database connections if needed
            self._initialize_analytics_db()
            
            logger.debug("✅ Farm analytics system initialized")
            
        except Exception as e:
            logger.debug(f"Farm analytics setup skipped: {e}")
    
    def _initialize_analytics_db(self):
        """
        Initialize connections to analytics databases or services.
        
        Can be extended to connect to:
        - Time-series databases for metrics
        - Data warehouses for reporting
        - External analytics services
        - Real-time monitoring systems
        """
        try:
            # Check if we should use external analytics
            if hasattr(settings, 'FARM_ANALYTICS_DATABASE_URL'):
                self._setup_external_analytics_db()
            else:
                # Use Django's default database for analytics
                self._setup_internal_analytics()
                
        except Exception as e:
            logger.debug(f"Analytics DB initialization skipped: {e}")
    
    def _setup_external_analytics_db(self):
        """
        Setup connections to external analytics databases.
        """
        # Placeholder for external database connections
        # This would typically involve:
        # - Setting up database connections
        # - Creating connection pools
        # - Configuring query optimizations
        pass
    
    def _setup_internal_analytics(self):
        """
        Setup internal analytics using Django's database.
        """
        # For most applications, Django's built-in database is sufficient
        # We can create analytics tables or use existing models
        pass
    
    def _setup_periodic_tasks(self):
        """
        Setup periodic background tasks for farm management.
        
        Tasks can include:
        - Daily farm performance reports
        - Weekly verification status reviews
        - Monthly analytics generation
        - Seasonal product planning
        """
        try:
            # Check if Celery is available
            if hasattr(settings, 'CELERY_BROKER_URL'):
                self._setup_celery_tasks()
            elif hasattr(settings, 'BACKGROUND_TASK_MODULE'):
                # Setup Django Background Tasks or similar
                self._setup_background_tasks()
            else:
                # Log that no task scheduler is configured
                logger.debug("No task scheduler configured for farm management")
                
        except Exception as e:
            logger.debug(f"Periodic tasks setup skipped: {e}")
    
    def _setup_celery_tasks(self):
        """
        Setup Celery periodic tasks for farm management.
        """
        try:
            # Import Celery and register tasks
            from celery import current_app as celery_app
            
            # Example task registration (you would define these in tasks.py)
            # celery_app.add_periodic_task(
            #     crontab(hour=0, minute=0),  # Daily at midnight
            #     generate_farm_reports.s(),
            #     name='daily-farm-reports'
            # )
            
            logger.debug("✅ Celery tasks configured for farms")
            
        except ImportError:
            logger.debug("Celery not available for farm tasks")
        except Exception as e:
            logger.warning(f"Celery task setup incomplete: {e}")
    
    def _setup_background_tasks(self):
        """
        Setup Django Background Tasks or similar for farm management.
        """
        try:
            # This would setup Django Background Tasks, Django-Q, or similar
            # Placeholder for background task system integration
            
            logger.debug("✅ Background tasks configured for farms")
            
        except Exception as e:
            logger.debug(f"Background task setup skipped: {e}")
    
    def _is_main_process(self):
        """
        Check if this is the main Django process to avoid duplicate initialization.
        
        Useful in development when auto-reloader runs multiple processes.
        """
        # In Django development server, RUN_MAIN is set to 'true' for the main process
        # In production, we always run initialization
        return os.environ.get('RUN_MAIN') == 'true' or not settings.DEBUG
    
    def get_farm_statistics(self):
        """
        Public method to retrieve farm application statistics.
        
        Can be used by:
        - Admin dashboard
        - API endpoints
        - Reporting systems
        - Monitoring tools
        
        Returns:
            dict: Statistics about farms in the system
        """
        try:
            from .models import Farm
            
            stats = {
                'total_farms': 0,
                'verified_farms': 0,
                'active_farms': 0,
                'farms_with_products': 0,
                'recent_farms': 0,
            }
            
            # Only calculate if we have the Farm model
            if Farm._meta.installed:
                stats.update({
                    'total_farms': Farm.objects.count(),
                    'verified_farms': Farm.objects.filter(is_verified=True).count(),
                    'active_farms': Farm.objects.filter(is_active=True).count(),
                    'farms_with_products': Farm.objects.filter(products__isnull=False).distinct().count(),
                    'recent_farms': Farm.objects.filter(created_at__gte=timezone.now() - timezone.timedelta(days=30)).count(),
                })
            
            return stats
            
        except Exception as e:
            logger.error(f"Error getting farm statistics: {e}")
            # Return safe defaults in case of error
            return {
                'total_farms': 0,
                'verified_farms': 0,
                'active_farms': 0,
                'farms_with_products': 0,
                'recent_farms': 0,
                'error': str(e)
            }
    
    def get_application_info(self):
        """
        Get comprehensive information about the farms application.
        
        Returns:
            dict: Application configuration and status information
        """
        return {
            'name': self.name,
            'verbose_name': str(self.verbose_name),
            'version': getattr(settings, 'FARMS_APP_VERSION', '1.0.0'),
            'features': {
                'verification_system': bool(self.verification_settings),
                'analytics': bool(self.analytics_config),
                'signals_loaded': hasattr(self, '_signals_loaded'),
            },
            'settings': {
                'auto_verify_small_farms': self.verification_settings.get('auto_verify_small_farms', False),
                'track_performance': self.analytics_config.get('track_performance', True),
            },
            'status': 'initialized'
        }