from rest_framework import serializers
from django.core.validators import MinValueValidator, MaxValueValidator
from django.db import transaction
from django.db.models import Avg
from .models import Product, Category, ProductImage, ProductReview, Wishlist
from apps.users.models import User
from apps.farms.models import Farm


class CategorySerializer(serializers.ModelSerializer):
    product_count = serializers.IntegerField(read_only=True)
    has_subcategories = serializers.BooleanField(read_only=True)
    
    class Meta:
        model = Category
        fields = ('id', 'name', 'description', 'image', 'parent', 
                 'is_active', 'product_count', 'has_subcategories', 
                 'created_at', 'updated_at')
        read_only_fields = ('id', 'created_at', 'updated_at')


class ProductImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProductImage
        fields = ('id', 'image', 'alt_text', 'is_primary', 'order', 'created_at')
        read_only_fields = ('id', 'created_at')


class ProductReviewSerializer(serializers.ModelSerializer):
    customer_name = serializers.ReadOnlyField(source='customer.get_display_name')
    customer_avatar = serializers.SerializerMethodField()
    
    class Meta:
        model = ProductReview
        fields = ('id', 'product', 'customer', 'customer_name', 'customer_avatar',
                 'rating', 'title', 'comment', 'is_verified_purchase', 
                 'helpful_count', 'created_at', 'updated_at')
        read_only_fields = ('id', 'customer', 'customer_name', 'customer_avatar',
                           'is_verified_purchase', 'helpful_count', 'created_at', 'updated_at')
    
    def get_customer_avatar(self, obj):
        if obj.customer.profile_picture:
            return obj.customer.profile_picture.url
        return None
    
    def validate_rating(self, value):
        if value < 1 or value > 5:
            raise serializers.ValidationError("Rating must be between 1 and 5")
        return value
    
    def create(self, validated_data):
        # Check if user has already reviewed this product
        user = self.context['request'].user
        product = validated_data['product']
        
        if ProductReview.objects.filter(product=product, customer=user).exists():
            raise serializers.ValidationError("You have already reviewed this product")
        
        return super().create(validated_data)


class ProductSerializer(serializers.ModelSerializer):
    farmer_name = serializers.ReadOnlyField(source='farmer.get_display_name')
    category_name = serializers.ReadOnlyField(source='category.name')
    images = ProductImageSerializer(many=True, read_only=True)
    review_count = serializers.ReadOnlyField(source='total_reviews')
    is_available = serializers.BooleanField(read_only=True)
    
    class Meta:
        model = Product
        fields = ('id', 'name', 'description', 'category', 'category_name', 
                 'farmer', 'farmer_name', 'price', 'unit', 'unit_price',
                 'stock_quantity', 'min_order_quantity', 'max_order_quantity',
                 'status', 'is_organic', 'is_featured', 'is_available',
                 'average_rating', 'review_count', 'total_sold', 'images',
                 'created_at', 'updated_at')
        read_only_fields = ('id', 'farmer_name', 'category_name', 'unit_price',
                           'average_rating', 'review_count', 'total_sold', 
                           'created_at', 'updated_at')


class ProductDetailSerializer(ProductSerializer):
    reviews = ProductReviewSerializer(many=True, read_only=True)
    farmer_profile = serializers.SerializerMethodField()
    
    class Meta(ProductSerializer.Meta):
        fields = ProductSerializer.Meta.fields + ('reviews', 'farmer_profile', 'published_at')
    
    def get_farmer_profile(self, obj):
        from apps.users.serializers import FarmerProfileSerializer
        return FarmerProfileSerializer(obj.farmer).data


class ProductCreateSerializer(serializers.ModelSerializer):
    photo = serializers.ImageField(required=False, write_only=True)

    @transaction.atomic
    def create(self, validated_data):
        photo = validated_data.pop('photo', None)
        product = super().create(validated_data)
        if photo:
            ProductImage.objects.create(product=product, image=photo, is_primary=True, alt_text=product.name)
        return product

    class Meta:
        model = Product
        fields = ('id', 'name', 'description', 'category', 'price', 'unit',
                 'stock_quantity', 'min_order_quantity', 'max_order_quantity',
                 'is_organic', 'status', 'photo')
    
    def validate_price(self, value):
        if value <= 0:
            raise serializers.ValidationError("Price must be greater than 0")
        return value
    
    def validate_stock_quantity(self, value):
        if value < 0:
            raise serializers.ValidationError("Stock quantity cannot be negative")
        return value


class WishlistSerializer(serializers.ModelSerializer):
    product_name = serializers.ReadOnlyField(source='product.name')
    product_price = serializers.ReadOnlyField(source='product.price')
    product_image = serializers.SerializerMethodField()
    product_available = serializers.ReadOnlyField(source='product.is_available')
    
    class Meta:
        model = Wishlist
        fields = ('id', 'product', 'product_name', 'product_price', 
                 'product_image', 'product_available', 'created_at')
        read_only_fields = ('id', 'product_name', 'product_price', 
                           'product_image', 'product_available', 'created_at')
    
    def get_product_image(self, obj):
        primary_image = obj.product.images.filter(is_primary=True).first()
        if primary_image:
            return primary_image.image.url
        return None
    
    def create(self, validated_data):
        user = self.context['request'].user
        product = validated_data['product']
        
        # Check if product is already in wishlist
        if Wishlist.objects.filter(customer=user, product=product).exists():
            raise serializers.ValidationError("Product is already in your wishlist")
        
        return Wishlist.objects.create(customer=user, **validated_data)


class ProductSearchSerializer(serializers.Serializer):
    query = serializers.CharField(required=False, allow_blank=True)
    category = serializers.PrimaryKeyRelatedField(
        queryset=Category.objects.filter(is_active=True), 
        required=False
    )
    min_price = serializers.DecimalField(
        max_digits=10, decimal_places=2, required=False, min_value=0
    )
    max_price = serializers.DecimalField(
        max_digits=10, decimal_places=2, required=False, min_value=0
    )
    min_rating = serializers.DecimalField(
        max_digits=3, decimal_places=2, required=False, min_value=0, max_value=5
    )
    is_organic = serializers.BooleanField(required=False)
    in_stock = serializers.BooleanField(required=False)
    
    def validate(self, attrs):
        min_price = attrs.get('min_price')
        max_price = attrs.get('max_price')
        
        if min_price and max_price and min_price > max_price:
            raise serializers.ValidationError({
                'min_price': 'Minimum price cannot be greater than maximum price'
            })
        
        return attrs


class ProductAnalyticsSerializer(serializers.Serializer):
    total_products = serializers.IntegerField()
    active_products = serializers.IntegerField()
    out_of_stock_products = serializers.IntegerField()
    total_sold = serializers.IntegerField()
    average_rating = serializers.DecimalField(max_digits=3, decimal_places=2)
    total_revenue = serializers.DecimalField(max_digits=12, decimal_places=2)