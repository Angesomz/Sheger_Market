from rest_framework import serializers
from django.core.validators import MinValueValidator, MaxValueValidator
from django.db.models import Avg, Sum, F
from .models import Farm, FarmImage, FarmingPractice
from apps.users.models import User
from apps.products.models import Product


class FarmImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = FarmImage
        fields = ('id', 'image', 'caption', 'is_primary', 'order', 'created_at')
        read_only_fields = ('id', 'created_at')


class FarmingPracticeSerializer(serializers.ModelSerializer):
    practice_type_display = serializers.ReadOnlyField(source='get_practice_type_display')
    
    class Meta:
        model = FarmingPractice
        fields = ('id', 'farm', 'practice_type', 'practice_type_display', 
                 'description', 'implemented_date', 'is_active')
        read_only_fields = ('id', 'practice_type_display')


class FarmSerializer(serializers.ModelSerializer):
    farmer_name = serializers.ReadOnlyField(source='farmer.get_display_name')
    farmer_phone = serializers.ReadOnlyField(source='farmer.phone_number')
    images = FarmImageSerializer(many=True, read_only=True)
    practices = FarmingPracticeSerializer(many=True, read_only=True)
    full_address = serializers.ReadOnlyField()
    utilization_rate = serializers.ReadOnlyField()
    certification_display = serializers.ReadOnlyField(source='get_certification_display')
    farm_type_display = serializers.ReadOnlyField(source='get_farm_type_display')
    
    class Meta:
        model = Farm
        fields = ('id', 'name', 'farmer', 'farmer_name', 'farmer_phone', 
                 'description', 'farm_type', 'farm_type_display', 'certification',
                 'certification_display', 'sub_city', 'woreda', 'kebele',
                 'house_number', 'latitude', 'longitude', 'full_address',
                 'total_area', 'cultivated_area', 'utilization_rate',
                 'contact_phone', 'contact_email', 'website', 'is_verified',
                 'is_active', 'total_products', 'total_orders', 'average_rating',
                 'images', 'practices', 'established_date', 'created_at', 'updated_at')
        read_only_fields = ('id', 'farmer_name', 'farmer_phone', 'full_address',
                           'utilization_rate', 'total_products', 'total_orders',
                           'average_rating', 'created_at', 'updated_at')


class FarmDetailSerializer(FarmSerializer):
    product_stats = serializers.SerializerMethodField()
    revenue_stats = serializers.SerializerMethodField()
    
    class Meta(FarmSerializer.Meta):
        fields = FarmSerializer.Meta.fields + ('product_stats', 'revenue_stats', 'verification_date')
    
    def get_product_stats(self, obj):
        products = obj.products.filter(is_active=True)
        return {
            'active_products': products.filter(status='active').count(),
            'out_of_stock': products.filter(status='out_of_stock').count(),
            'draft_products': products.filter(status='draft').count(),
            'total_products': products.count()
        }
    
    def get_revenue_stats(self, obj):
        products = obj.products.filter(is_active=True)
        total_revenue = products.aggregate(
            total=Sum(F('price') * F('total_sold'))
        )['total'] or 0
        
        return {
            'total_revenue': total_revenue,
            'this_month': products.filter(
                order_items__order__ordered_at__month=serializers.SerializerMethodField().get_current_month()
            ).aggregate(
                total=Sum(F('price') * F('order_items__quantity'))
            )['total'] or 0,
        }


class FarmCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Farm
        fields = ('name', 'description', 'farm_type', 'certification',
                 'sub_city', 'woreda', 'kebele', 'house_number',
                 'latitude', 'longitude', 'total_area', 'cultivated_area',
                 'contact_phone', 'contact_email', 'website', 'established_date')
    
    def validate_total_area(self, value):
        if value <= 0:
            raise serializers.ValidationError("Total area must be greater than 0")
        return value
    
    def validate_cultivated_area(self, value):
        if value < 0:
            raise serializers.ValidationError("Cultivated area cannot be negative")
        return value
    
    def validate(self, attrs):
        cultivated_area = attrs.get('cultivated_area', 0)
        total_area = attrs.get('total_area', 0)
        
        if cultivated_area > total_area:
            raise serializers.ValidationError({
                'cultivated_area': 'Cultivated area cannot be greater than total area'
            })
        
        return attrs


class FarmAnalyticsSerializer(serializers.Serializer):
    farm_info = serializers.DictField()
    product_stats = serializers.DictField()
    revenue_stats = serializers.DictField()