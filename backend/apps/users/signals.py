from django.db.models.signals import post_save
from django.dispatch import receiver
from django.core.mail import send_mail
from django.conf import settings
from .models import User


@receiver(post_save, sender=User)
def user_post_save(sender, instance, created, **kwargs):
    """
    Signal to handle user post-save actions
    """
    if created:
        # Send welcome email
        if instance.email and settings.EMAIL_BACKEND != 'django.core.mail.backends.console.EmailBackend':
            try:
                send_mail(
                    'Welcome to Sheger Market!',
                    f'Hello {instance.get_display_name()},\n\nWelcome to Sheger Market! '
                    f'We are excited to have you on board.\n\n'
                    f'Your account has been created successfully.\n\n'
                    f'Best regards,\nSheger Market Team',
                    settings.DEFAULT_FROM_EMAIL,
                    [instance.email],
                    fail_silently=True,
                )
            except Exception:
                # Fail silently if email sending fails
                pass
        
        # Create farmer profile if user is a farmer
        if instance.is_farmer:
            # We'll handle this when we create the FarmerProfile model
            pass