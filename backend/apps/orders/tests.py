from decimal import Decimal
from io import BytesIO
from tempfile import TemporaryDirectory

from PIL import Image
from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import override_settings

from django.urls import reverse
from rest_framework.test import APITestCase
from apps.products.models import Product, Category
from apps.users.models import User
from .models import Order


class MarketCheckoutTests(APITestCase):
    def setUp(self):
        self.shopper = User.objects.create_user(username='shopper', phone_number='0911223344')
        farmer = User.objects.create_user(username='grower', email='grower@example.org', phone_number='0911223355', user_type='farmer')
        self.product = Product.objects.create(
            name='Tomatoes', description='Vine tomatoes', farmer=farmer,
            category=Category.objects.get(name='Vegetables'), price=Decimal('25.50'),
            unit='kg', stock_quantity=4, status='active',
        )
        self.payload = {
            'items': [{'product_id': self.product.pk, 'quantity': 2}],
            'payment_method': 'cash_on_delivery', 'delivery_address': 'Test address',
        }

    def test_listing_to_checkout(self):
        response = self.client.get(reverse('product-list'), {'search': 'Tomatoes'})
        self.assertEqual(response.status_code, 200)
        detail = self.client.get(reverse('product-detail', args=[self.product.pk]))
        self.assertEqual(detail.status_code, 200)
        self.assertEqual(detail.data['name'], 'Tomatoes')
        self.client.force_authenticate(self.shopper)
        receipt = self.client.post(reverse('checkout'), self.payload, format='json')
        self.assertEqual(receipt.status_code, 200, receipt.data)
        order = Order.objects.get(order_number=receipt.data['order_number'])
        self.assertEqual(order.total_amount, Decimal('108.65'))
        self.assertEqual(order.items.get().farmer_id, self.product.farmer_id)
        self.product.refresh_from_db()
        self.assertEqual(self.product.stock_quantity, 2)

    def test_overstock_rejected_without_creating_order(self):
        self.client.force_authenticate(self.shopper)
        self.payload['items'][0]['quantity'] = 5
        response = self.client.post(reverse('checkout'), self.payload, format='json')
        self.assertEqual(response.status_code, 400)
        self.assertFalse(Order.objects.exists())
        self.product.refresh_from_db()
        self.assertEqual(self.product.stock_quantity, 4)

    def test_farmer_can_publish_and_customer_can_find_listing(self):
        self.client.force_authenticate(self.product.farmer)
        fields = {
            'name': 'Highland coffee', 'description': 'Whole beans', 'price': '120.00',
            'category': Category.objects.get(name='Coffee').pk, 'unit': 'pack',
            'stock_quantity': 5, 'status': 'active',
        }
        image = BytesIO()
        Image.new('RGB', (12, 12), 'green').save(image, 'PNG')
        fields['photo'] = SimpleUploadedFile('coffee.png', image.getvalue(), content_type='image/png')
        with TemporaryDirectory() as media, override_settings(MEDIA_ROOT=media):
            response = self.client.post(reverse('product-list'), fields, format='multipart')
        self.assertEqual(response.status_code, 201, response.data)
        self.client.force_authenticate(None)
        response = self.client.get(reverse('product-detail', args=[response.data['id']]))
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data['category_name'], 'Coffee')
        self.assertTrue(response.data['images'][0]['is_primary'])

    def test_staff_report_period_and_permissions(self):
        from datetime import timedelta
        from django.utils import timezone
        report = reverse('admin-market-report')
        self.assertEqual(self.client.get(report).status_code, 401)
        self.client.force_authenticate(self.shopper)
        self.assertEqual(self.client.get(report).status_code, 403)
        self.assertEqual(self.client.post(reverse('checkout'), self.payload, format='json').status_code, 200)
        self.client.force_authenticate(self.product.farmer)
        self.assertEqual(self.client.get(report).status_code, 403)
        self.shopper.is_staff = True
        self.client.force_authenticate(self.shopper)
        response = self.client.get(report, {'days': 7})
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data['management'], [])
        from django.contrib.auth.models import Permission
        self.shopper.user_permissions.add(Permission.objects.get(content_type__app_label='products', codename='view_product'))
        self.shopper.refresh_from_db()
        # Re-fetch the user so Django recalculates its per-instance permission cache.
        staff = User.objects.get(pk=self.shopper.pk)
        staff.is_staff = True
        self.client.force_authenticate(staff)
        permitted = self.client.get(report).data['management']
        self.assertEqual([section['title'] for section in permitted], ['Product listings'])
        self.assertEqual(len(response.data['trend']), 7)
        self.assertEqual(response.data['orders'], 1)
        self.assertEqual(response.data['gross_order_value'], Decimal('108.65'))
        self.assertEqual(response.data['products'][0]['units'], 2)
        self.assertEqual(response.data['statuses'][0]['count'], 1)
        Order.objects.update(status='cancelled', ordered_at=timezone.now()-timedelta(days=10))
        self.assertEqual(self.client.get(report, {'days':7}).data['orders'], 0)
        month=self.client.get(report, {'days':30}).data
        self.assertEqual(month['orders'], 1)
        self.assertEqual(month['products'], [])
        self.assertEqual(self.client.get(report, {'days':'invalid'}).status_code, 400)
