from tempfile import TemporaryDirectory
from django.core.management import call_command
from django.test import override_settings
from django.urls import reverse
from rest_framework.test import APITestCase
from .models import Category, Product


class MarketFilterTests(APITestCase):
    def test_catalog_filters_and_ordering(self):
        with TemporaryDirectory() as media, override_settings(MEDIA_ROOT=media):
            call_command('seed_sample_market', verbosity=0)
            self.assertEqual(Product.objects.count(), 12)
            url = reverse('product-list')
            category = Category.objects.get(name='Vegetables')
            result = self.client.get(url, {
                'category': category.pk, 'is_organic': 'true', 'max_price': '70',
                'in_stock': 'true', 'ordering': 'price',
            })
            self.assertEqual([p['name'] for p in result.data['results']],
                             ['Carrots with tops', 'Fresh garlic bulbs'])
            self.assertEqual(self.client.get(url, {'in_stock':'false'}).data['count'], 12)
            self.assertEqual(self.client.get(url, {'in_stock':'true'}).data['count'], 11)
            self.assertEqual(self.client.get(url, {'is_featured':'true'}).data['count'], 4)
            self.assertEqual(self.client.get(url, {'search':'coffee'}).data['count'], 1)
            self.assertEqual(self.client.get(url, {'min_rating':'4'}).data['count'], 0)
            self.assertEqual(self.client.get(url, {'max_price':'free'}).status_code, 400)
