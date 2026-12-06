from django.db import models
from django.core.validators import MinValueValidator, MaxValueValidator
from django.utils import timezone
from apps.users.models import User


class Category(models.Model):
    """
    Product categories for better organization
    """
    name = models.CharField(max_length=100, unique=True)
    description = models.TextField(blank=True, null=True)
    image = models.ImageField(upload_to='categories/%Y/%m/%d/', blank=True, null=True)
    parent = models.ForeignKey('self', on_delete=models.CASCADE, null=True, blank=True, related_name='subcategories')
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'categories'
        verbose_name = 'Category'
        verbose_name_plural = 'Categories'
        ordering = ['name']

    def __str__(self):
        return self.name

    @property
    def has_subcategories(self):
        return self.subcategories.exists()

    @property
    def products_count(self):
        return self.products.filter(is_active=True).count()


class Product(models.Model):
    """
    Main product model for Sheger Market
    """
    UNIT_CHOICES = (
        ('kg', 'Kilogram'),
        ('g', 'Gram'),
        ('lb', 'Pound'),
        ('piece', 'Piece'),
        ('bunch', 'Bunch'),
        ('pack', 'Pack'),
        ('liter', 'Liter'),
        ('ml', 'Milliliter'),
    )

    STATUS_CHOICES = (
        ('draft', 'Draft'),
        ('active', 'Active'),
        ('out_of_stock', 'Out of Stock'),
        ('discontinued', 'Discontinued'),
    )

    # Basic information
    name = models.CharField(max_length=200)
    description = models.TextField()
    category = models.ForeignKey(Category, on_delete=models.PROTECT, related_name='products')
    farmer = models.ForeignKey(User, on_delete=models.CASCADE, related_name='products', limit_choices_to={'user_type': 'farmer'})
    
    # Pricing and inventory
    price = models.DecimalField(max_digits=10, decimal_places=2, validators=[MinValueValidator(0)])
    unit = models.CharField(max_length=20, choices=UNIT_CHOICES)
    unit_price = models.DecimalField(max_digits=10, decimal_places=2, blank=True, null=True, 
                                   help_text="Price per standard unit (e.g., per kg)")
    stock_quantity = models.PositiveIntegerField(default=0)
    min_order_quantity = models.PositiveIntegerField(default=1)
    max_order_quantity = models.PositiveIntegerField(blank=True, null=True)
    
    # Product status and visibility
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='draft')
    is_organic = models.BooleanField(default=False)
    is_featured = models.BooleanField(default=False)
    is_active = models.BooleanField(default=True)
    
    # Ratings and statistics
    average_rating = models.DecimalField(max_digits=3, decimal_places=2, default=0, 
                                       validators=[MinValueValidator(0), MaxValueValidator(5)])
    total_reviews = models.PositiveIntegerField(default=0)
    total_sold = models.PositiveIntegerField(default=0)
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    published_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        db_table = 'products'
        verbose_name = 'Product'
        verbose_name_plural = 'Products'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['farmer']),
            models.Index(fields=['category']),
            models.Index(fields=['status']),
            models.Index(fields=['is_active']),
            models.Index(fields=['average_rating']),
            models.Index(fields=['created_at']),
        ]
        constraints = [
            models.CheckConstraint(
                check=models.Q(price__gte=0),
                name='positive_price'
            ),
            models.CheckConstraint(
                check=models.Q(stock_quantity__gte=0),
                name='non_negative_stock'
            ),
        ]

    def __str__(self):
        return f"{self.name} - {self.farmer.username}"

    def save(self, *args, **kwargs):
        # Calculate unit price if not set
        if not self.unit_price and self.price:
            self.unit_price = self.price
        
        # Set published_at when status changes to active
        if self.status == 'active' and not self.published_at:
            self.published_at = timezone.now()
        
        super().save(*args, **kwargs)

    @property
    def is_available(self):
        return self.status == 'active' and self.stock_quantity > 0 and self.is_active

    @property
    def main_image(self):
        photo = self.images.order_by("-is_primary", "order", "created_at").first()
        return photo.image if photo else None

    @property
    def discount_percentage(self):
        """Calculate discount percentage if there's a sale price"""
        # You can extend this when you add sale_price field
        return 0

    def update_rating(self):
        """Update average rating based on reviews"""
        reviews = self.reviews.filter(is_active=True)
        if reviews.exists():
            self.average_rating = reviews.aggregate(models.Avg('rating'))['rating__avg'] or 0
            self.total_reviews = reviews.count()
            self.save(update_fields=['average_rating', 'total_reviews'])

    def reduce_stock(self, quantity):
        """Reduce stock quantity when order is placed"""
        if quantity <= self.stock_quantity:
            self.stock_quantity -= quantity
            self.total_sold += quantity
            if self.stock_quantity == 0:
                self.status = 'out_of_stock'
            self.save()
            return True
        return False

    def increase_stock(self, quantity):
        """Increase stock quantity (for restocking)"""
        self.stock_quantity += quantity
        if self.status == 'out_of_stock' and self.stock_quantity > 0:
            self.status = 'active'
        self.save()


class ProductImage(models.Model):
    """
    Multiple images for a product
    """
    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name='images')
    image = models.ImageField(upload_to='products/%Y/%m/%d/')
    alt_text = models.CharField(max_length=200, blank=True, null=True)
    is_primary = models.BooleanField(default=False)
    order = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'product_images'
        verbose_name = 'Product Image'
        verbose_name_plural = 'Product Images'
        ordering = ['order', 'created_at']
        constraints = [
            models.UniqueConstraint(
                fields=['product', 'is_primary'],
                condition=models.Q(is_primary=True),
                name='unique_primary_image_per_product'
            )
        ]

    def __str__(self):
        return f"Image for {self.product.name}"

    def save(self, *args, **kwargs):
        # Ensure only one primary image per product
        if self.is_primary:
            ProductImage.objects.filter(
                product=self.product, 
                is_primary=True
            ).update(is_primary=False)
        super().save(*args, **kwargs)


class ProductReview(models.Model):
    """
    Customer reviews and ratings for products
    """
    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name='reviews')
    customer = models.ForeignKey(User, on_delete=models.CASCADE, related_name='reviews', 
                               limit_choices_to={'user_type': 'customer'})
    rating = models.PositiveIntegerField(
        validators=[MinValueValidator(1), MaxValueValidator(5)],
        help_text="Rating from 1 to 5 stars"
    )
    title = models.CharField(max_length=200)
    comment = models.TextField()
    is_verified_purchase = models.BooleanField(default=False)
    is_active = models.BooleanField(default=True)
    helpful_count = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'product_reviews'
        verbose_name = 'Product Review'
        verbose_name_plural = 'Product Reviews'
        ordering = ['-created_at']
        unique_together = ['product', 'customer']
        indexes = [
            models.Index(fields=['product', 'rating']),
            models.Index(fields=['customer']),
            models.Index(fields=['created_at']),
        ]

    def __str__(self):
        return f"{self.rating} stars - {self.product.name} by {self.customer.username}"

    def save(self, *args, **kwargs):
        super().save(*args, **kwargs)
        # Update product rating when review is saved
        self.product.update_rating()


class Wishlist(models.Model):
    """
    Customer wishlist for saving favorite products
    """
    customer = models.ForeignKey(User, on_delete=models.CASCADE, related_name='wishlists',
                               limit_choices_to={'user_type': 'customer'})
    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name='wishlisted_by')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'wishlists'
        verbose_name = 'Wishlist'
        verbose_name_plural = 'Wishlists'
        unique_together = ['customer', 'product']
        indexes = [
            models.Index(fields=['customer']),
            models.Index(fields=['created_at']),
        ]

    def __str__(self):
        return f"{self.customer.username} - {self.product.name}"