from django.db import models
from django.core.validators import MinValueValidator, MaxValueValidator
from django.utils import timezone
from apps.users.models import User


class Farm(models.Model):
    """
    Farm model for farmers to manage their farms
    """
    FARM_TYPE_CHOICES = (
        ('vegetable', 'Vegetable Farm'),
        ('fruit', 'Fruit Farm'),
        ('grain', 'Grain Farm'),
        ('poultry', 'Poultry Farm'),
        ('dairy', 'Dairy Farm'),
        ('mixed', 'Mixed Farming'),
        ('organic', 'Organic Farm'),
        ('greenhouse', 'Greenhouse Farming'),
    )

    CERTIFICATION_CHOICES = (
        ('organic', 'Organic Certified'),
        ('fair_trade', 'Fair Trade'),
        ('local', 'Local Produce'),
        ('none', 'No Certification'),
    )

    # Basic farm information
    name = models.CharField(max_length=200)
    farmer = models.ForeignKey(User, on_delete=models.CASCADE, related_name='farms', 
                             limit_choices_to={'user_type': 'farmer'})
    description = models.TextField(blank=True, null=True)
    farm_type = models.CharField(max_length=50, choices=FARM_TYPE_CHOICES)
    certification = models.CharField(max_length=50, choices=CERTIFICATION_CHOICES, default='none')
    
    # Location details
    sub_city = models.CharField(max_length=100)
    woreda = models.CharField(max_length=10)
    kebele = models.CharField(max_length=10, blank=True, null=True)
    house_number = models.CharField(max_length=20, blank=True, null=True)
    latitude = models.DecimalField(max_digits=9, decimal_places=6, blank=True, null=True)
    longitude = models.DecimalField(max_digits=9, decimal_places=6, blank=True, null=True)
    
    # Farm specifications
    total_area = models.DecimalField(
        max_digits=8, 
        decimal_places=2, 
        validators=[MinValueValidator(0)],
        help_text="Total farm area in hectares"
    )
    cultivated_area = models.DecimalField(
        max_digits=8, 
        decimal_places=2, 
        validators=[MinValueValidator(0)],
        help_text="Cultivated area in hectares"
    )
    
    # Contact and business information
    contact_phone = models.CharField(max_length=15, blank=True, null=True)
    contact_email = models.EmailField(blank=True, null=True)
    website = models.URLField(blank=True, null=True)
    
    # Farm status
    is_verified = models.BooleanField(default=False)
    is_active = models.BooleanField(default=True)
    verification_date = models.DateTimeField(null=True, blank=True)
    
    # Statistics
    total_products = models.PositiveIntegerField(default=0)
    total_orders = models.PositiveIntegerField(default=0)
    average_rating = models.DecimalField(
        max_digits=3, 
        decimal_places=2, 
        default=0,
        validators=[MinValueValidator(0), MaxValueValidator(5)]
    )
    
    # Timestamps
    established_date = models.DateField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'farms'
        verbose_name = 'Farm'
        verbose_name_plural = 'Farms'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['farmer']),
            models.Index(fields=['farm_type']),
            models.Index(fields=['sub_city']),
            models.Index(fields=['is_verified']),
            models.Index(fields=['average_rating']),
        ]

    def __str__(self):
        return f"{self.name} - {self.farmer.username}"

    @property
    def full_address(self):
        """Get formatted farm address"""
        address_parts = []
        if self.sub_city:
            address_parts.append(self.sub_city)
        if self.woreda:
            address_parts.append(f"Woreda {self.woreda}")
        if self.kebele:
            address_parts.append(f"Kebele {self.kebele}")
        if self.house_number:
            address_parts.append(f"House No. {self.house_number}")
        
        return ", ".join(address_parts) if address_parts else "Address not specified"

    @property
    def utilization_rate(self):
        """Calculate land utilization rate"""
        if self.total_area > 0:
            return (self.cultivated_area / self.total_area) * 100
        return 0

    def update_statistics(self):
        """Update farm statistics"""
        self.total_products = self.products.filter(is_active=True).count()
        self.total_orders = self.orders.count()
        
        # Calculate average rating from products
        products = self.products.filter(is_active=True)
        if products.exists():
            avg_rating = products.aggregate(models.Avg('average_rating'))['average_rating__avg'] or 0
            self.average_rating = round(avg_rating, 2)
        
        self.save()

    def verify_farm(self):
        """Mark farm as verified"""
        self.is_verified = True
        self.verification_date = timezone.now()
        self.save()


class FarmImage(models.Model):
    """
    Farm images for gallery
    """
    farm = models.ForeignKey(Farm, on_delete=models.CASCADE, related_name='images')
    image = models.ImageField(upload_to='farms/%Y/%m/%d/')
    caption = models.CharField(max_length=200, blank=True, null=True)
    is_primary = models.BooleanField(default=False)
    order = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'farm_images'
        verbose_name = 'Farm Image'
        verbose_name_plural = 'Farm Images'
        ordering = ['order', 'created_at']

    def __str__(self):
        return f"Image for {self.farm.name}"


class FarmingPractice(models.Model):
    """
    Sustainable farming practices used by the farm
    """
    PRACTICE_CHOICES = (
        ('crop_rotation', 'Crop Rotation'),
        ('organic_fertilizers', 'Organic Fertilizers'),
        ('water_conservation', 'Water Conservation'),
        ('integrated_pest_mgmt', 'Integrated Pest Management'),
        ('soil_conservation', 'Soil Conservation'),
        ('renewable_energy', 'Renewable Energy'),
    )

    farm = models.ForeignKey(Farm, on_delete=models.CASCADE, related_name='practices')
    practice_type = models.CharField(max_length=50, choices=PRACTICE_CHOICES)
    description = models.TextField(blank=True, null=True)
    implemented_date = models.DateField(blank=True, null=True)
    is_active = models.BooleanField(default=True)

    class Meta:
        db_table = 'farming_practices'
        verbose_name = 'Farming Practice'
        verbose_name_plural = 'Farming Practices'
        unique_together = ['farm', 'practice_type']

    def __str__(self):
        return f"{self.get_practice_type_display()} - {self.farm.name}"