from pathlib import Path

from django.core.files import File
from django.core.management.base import BaseCommand, CommandError
from django.db import transaction
from apps.products.models import Category, Product, ProductImage
from apps.users.models import User


# Image, name, department, price in ETB, selling unit, quantity, organic, featured.
ASSORTMENT = [
    ('tomatoes', 'Vine tomatoes', 'Vegetables', 85, 'kg', 28, True, True),
    ('avocado', 'Ripe avocados', 'Fruit', 120, 'kg', 16, True, True),
    ('coffee', 'Roasted highland coffee', 'Coffee', 390, 'pack', 14, False, True),
    ('honey', 'Golden wildflower honey', 'Honey', 285, 'pack', 10, False, True),
    ('carrots', 'Carrots with tops', 'Vegetables', 65, 'bunch', 20, True, False),
    ('teff', 'White teff grain', 'Grains', 155, 'kg', 35, False, False),
    ('onions', 'Red onions', 'Vegetables', 72, 'kg', 40, False, False),
    ('bananas', 'Small sweet bananas', 'Fruit', 95, 'kg', 18, False, False),
    ('peppers', 'Green chilli peppers', 'Vegetables', 55, 'pack', 12, False, False),
    ('kale', 'Gomen greens', 'Vegetables', 48, 'bunch', 0, True, False),
    ('lentils', 'Split red lentils', 'Pulses', 145, 'kg', 24, False, False),
    ('garlic', 'Fresh garlic bulbs', 'Vegetables', 68, 'pack', 15, True, False),
]


class Command(BaseCommand):
    help = 'Add the local sample stall without replacing existing listings or stock.'

    @transaction.atomic
    def handle(self, *args, **options):
        username = 'sheger_sample_stall'
        farmer = User.objects.filter(username=username).first()
        if farmer is None:
            farmer = User.objects.create_user(username=username, email='sample-stall@example.invalid',
                first_name='Sheger', last_name='Demo Stall', user_type='farmer', is_active=False)
        elif farmer.is_active or farmer.email != 'sample-stall@example.invalid':
            raise CommandError('The sample stall username is already in use.')
        created_count = 0
        directory = Path(__file__).resolve().parents[2] / 'sample_images'
        for image, name, department, price, unit, stock, organic, featured in reversed(ASSORTMENT):
            category, _ = Category.objects.get_or_create(name=department)
            product, created = Product.objects.get_or_create(farmer=farmer, name=name, defaults={
                'description': f'{name}, sold by the {unit}. Sample listing from the Sheger demo stall.',
                'category': category, 'price': price, 'unit': unit, 'stock_quantity': stock,
                'is_organic': organic, 'is_featured': featured, 'status': 'active',
            })
            created_count += int(created)
            if not product.images.exists():
                with (directory / (image + '.webp')).open('rb') as source:
                    ProductImage.objects.create(product=product, image=File(source, name=image+'.webp'),
                                                is_primary=True, alt_text=name)
        self.stdout.write(f'Added {created_count} sample listings.')
