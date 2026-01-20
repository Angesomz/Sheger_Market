from django.contrib.auth.models import AbstractUser
from django.db import models
from django.core.validators import RegexValidator
from django.utils import timezone
from django.utils.translation import gettext_lazy as _
from django.core.exceptions import ValidationError
import uuid


class User(AbstractUser):
    """
    Custom User model for Sheger Market with extended fields for farmers and customers.
    Enhanced with better validation, error handling, and additional features.
    """
    
    USER_TYPE_CHOICES = (
        ('customer', _('Customer')),
        ('farmer', _('Farmer')),
        ('admin', _('Administrator')),
    )
    
    GENDER_CHOICES = (
        ('male', _('Male')),
        ('female', _('Female')),
        ('other', _('Other')),
        ('prefer_not_to_say', _('Prefer not to say')),
    )
    
    # Ethiopian phone number validator
    phone_regex = RegexValidator(
        regex=r'^\+251[1-9][0-9]{8}$|^0[1-9][0-9]{8}$',
        message=_("Phone number must be entered in the format: '+251XXXXXXXXX' or '0XXXXXXXXX'. Up to 15 digits allowed.")
    )
    
    # Identification
    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False,
        verbose_name=_("ID")
    )
    
    # User type and role
    user_type = models.CharField(
        max_length=20, 
        choices=USER_TYPE_CHOICES, 
        default='customer',
        verbose_name=_("User Type"),
        help_text=_("Select the type of user account")
    )
    
    # Contact information
    phone_number = models.CharField(
    max_length=15, 
    unique=True,
    validators=[phone_regex],
    verbose_name=_("Phone Number"),
    blank=True,  # Add this temporarily
    null=True,   # Add this temporarily
    # ... rest of your config
)
    
    email = models.EmailField(
        blank=True, 
        null=True,
        unique=True,
        verbose_name=_("Email Address"),
        error_messages={
            'unique': _("A user with this email already exists."),
        }
    )
    
    # Profile information
    profile_picture = models.ImageField(
        upload_to='profiles/%Y/%m/%d/', 
        null=True, 
        blank=True,
        verbose_name=_("Profile Picture"),
        help_text=_("Upload a profile picture (optional)"),
        max_length=500
    )
    
    date_of_birth = models.DateField(
        null=True, 
        blank=True,
        verbose_name=_("Date of Birth")
    )
    
    gender = models.CharField(
        max_length=20,
        choices=GENDER_CHOICES,
        null=True,
        blank=True,
        verbose_name=_("Gender")
    )
    
    # Location fields specific to Ethiopia/Addis Ababa
    sub_city = models.CharField(
        max_length=100,
        null=True,
        blank=True,
        verbose_name=_("Sub-City"),
        help_text=_("e.g., Bole, Kirkos, Arada, etc.")
    )
    
    woreda = models.CharField(
        max_length=10,
        null=True,
        blank=True,
        verbose_name=_("Woreda"),
        help_text=_("Woreda number")
    )
    
    house_number = models.CharField(
        max_length=20,
        null=True,
        blank=True,
        verbose_name=_("House Number")
    )
    
    # Verification and status fields
    is_verified = models.BooleanField(
        default=False,
        verbose_name=_("Verified Account"),
        help_text=_("Designates whether the user has verified their phone number")
    )
    
    is_active = models.BooleanField(
        default=True,
        verbose_name=_("Active"),
        help_text=_("Designates whether this user should be treated as active. Unselect this instead of deleting accounts.")
    )
    
    # Additional security fields
    email_verified = models.BooleanField(
        default=False,
        verbose_name=_("Email Verified")
    )
    
    phone_verified = models.BooleanField(
        default=False,
        verbose_name=_("Phone Verified")
    )
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    last_login = models.DateTimeField(null=True, blank=True)
    email_verified_at = models.DateTimeField(null=True, blank=True)
    phone_verified_at = models.DateTimeField(null=True, blank=True)
    
    # Preferences
    language_preference = models.CharField(
        max_length=10,
        choices=(
            ('en', _('English')),
            ('am', _('Amharic')),
        ),
        default='en',
        verbose_name=_("Language Preference")
    )
    
    notification_enabled = models.BooleanField(
        default=True,
        verbose_name=_("Notifications Enabled"),
        help_text=_("Enable push notifications and emails")
    )

    def __str__(self):
        return f"{self.username} ({self.get_user_type_display()})"

    @property
    def full_name(self):
        """Return the full name of the user."""
        name = f"{self.first_name} {self.last_name}".strip()
        return name if name else _("No Name Provided")

    @property
    def is_farmer(self):
        """Check if user is a farmer."""
        return self.user_type == 'farmer'

    @property
    def is_customer(self):
        """Check if user is a customer."""
        return self.user_type == 'customer'

    @property
    def is_administrator(self):
        """Check if user is an administrator."""
        return self.user_type == 'admin' or self.is_staff or self.is_superuser

    def get_display_name(self):
        """Get display name, preferring full name over username."""
        if self.full_name and self.full_name != _("No Name Provided"):
            return self.full_name
        return self.username

    def verify_email(self):
        """Mark email as verified."""
        self.email_verified = True
        self.email_verified_at = timezone.now()
        self.save(update_fields=['email_verified', 'email_verified_at'])

    def verify_phone(self):
        """Mark phone as verified."""
        self.phone_verified = True
        self.is_verified = True
        self.phone_verified_at = timezone.now()
        self.save(update_fields=['phone_verified', 'is_verified', 'phone_verified_at'])

    def get_address(self):
        """Get formatted address."""
        address_parts = []
        if self.sub_city:
            address_parts.append(self.sub_city)
        if self.woreda:
            address_parts.append(f"{_('Woreda')} {self.woreda}")
        if self.house_number:
            address_parts.append(f"{_('House No.')} {self.house_number}")
        
        return ", ".join(address_parts) if address_parts else _("Address not specified")

    def get_age(self):
        """Calculate user's age if date_of_birth is provided."""
        if self.date_of_birth:
            today = timezone.now().date()
            return today.year - self.date_of_birth.year - (
                (today.month, today.day) < (self.date_of_birth.month, self.date_of_birth.day)
            )
        return None

    def clean(self):
        """Add model-level validation."""
        super().clean()
        
        # Validate date of birth is not in future
        if self.date_of_birth and self.date_of_birth > timezone.now().date():
            raise ValidationError({
                'date_of_birth': _('Date of birth cannot be in the future.')
            })
        
        # Validate email is provided for administrators
        if self.user_type == 'admin' and not self.email:
            raise ValidationError({
                'email': _('Email is required for administrator accounts.')
            })

    def save(self, *args, **kwargs):
        """Override save method to add custom logic."""
        # Normalize phone number format before saving
        if self.phone_number:
            if self.phone_number.startswith('0'):
                self.phone_number = '+251' + self.phone_number[1:]
            # Remove any spaces or special characters
            self.phone_number = ''.join(filter(str.isdigit, self.phone_number))
            if self.phone_number.startswith('251'):
                self.phone_number = '+' + self.phone_number
        
        # Ensure username is set if not provided
        if not self.username and self.phone_number:
            self.username = self.phone_number
        
        # Capitalize first and last names
        if self.first_name:
            self.first_name = self.first_name.strip().title()
        if self.last_name:
            self.last_name = self.last_name.strip().title()
        
        # Capitalize sub_city
        if self.sub_city:
            self.sub_city = self.sub_city.strip().title()
        
        # Auto-verify staff/superusers
        if (self.is_staff or self.is_superuser) and not self.is_verified:
            self.is_verified = True
        
        # Run full clean validation before saving
        self.full_clean()
        
        super().save(*args, **kwargs)

    def get_statistics(self):
        """Get user statistics (can be extended based on your app's needs)."""
        stats = {
            'account_age_days': (timezone.now() - self.created_at).days,
            'is_verified': self.is_verified,
            'has_email': bool(self.email),
            'has_profile_picture': bool(self.profile_picture),
            'has_complete_profile': all([self.first_name, self.last_name, self.phone_number]),
        }
        
        # Add farmer-specific stats if applicable
        if self.is_farmer:
            try:
                from apps.farms.models import Farm
                farm_stats = Farm.objects.filter(owner=self).aggregate(
                    total_farms=models.Count('id'),
                    active_farms=models.Count('id', filter=models.Q(is_active=True)),
                )
                stats.update(farm_stats)
            except ImportError:
                pass
        
        return stats

    class Meta:
        db_table = 'users'
        verbose_name = _('User')
        verbose_name_plural = _('Users')
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['user_type']),
            models.Index(fields=['phone_number']),
            models.Index(fields=['email']),
            models.Index(fields=['is_verified']),
            models.Index(fields=['is_active']),
            models.Index(fields=['created_at']),
            models.Index(fields=['last_login']),
        ]
        constraints = [
            models.CheckConstraint(
                check=models.Q(user_type__in=['customer', 'farmer', 'admin']),
                name='valid_user_type'
            ),
            models.CheckConstraint(
                check=models.Q(
                    models.Q(user_type='admin', email__isnull=False) | 
                    models.Q(user_type__in=['customer', 'farmer'])
                ),
                name='admin_requires_email'
            ),
        ]


# Optional: User Profile model for additional data (if you want to separate core and extended data)
class UserProfile(models.Model):
    """
    Extended profile information for users (optional separation).
    """
    user = models.OneToOneField(
        User,
        on_delete=models.CASCADE,
        related_name='user_profile',
        verbose_name=_("User")
    )
    
    bio = models.TextField(
        blank=True,
        null=True,
        verbose_name=_("Bio"),
        help_text=_("Tell us about yourself")
    )
    
    website = models.URLField(
        blank=True,
        null=True,
        verbose_name=_("Website")
    )
    
    social_media_links = models.JSONField(
        default=dict,
        blank=True,
        verbose_name=_("Social Media Links"),
        help_text=_("Store social media profiles as JSON")
    )
    
    preferences = models.JSONField(
        default=dict,
        blank=True,
        verbose_name=_("Preferences"),
        help_text=_("User preferences and settings")
    )
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'user_profiles'
        verbose_name = _('User Profile')
        verbose_name_plural = _('User Profiles')

    def __str__(self):
        return f"Profile for {self.user.username}"