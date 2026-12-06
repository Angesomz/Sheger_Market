from django.urls import reverse
from rest_framework.test import APITestCase


class MarketAccountTests(APITestCase):
    def test_customer_can_register_and_sign_in(self):
        details = {
            'username': 'marketshopper', 'email': 'shopper@example.org',
            'first_name': 'Market', 'last_name': 'Shopper', 'phone_number': '0911223377',
            'password': 'Example-pass-418!', 'password2': 'Example-pass-418!', 'user_type': 'customer',
        }
        url = reverse('user-register')
        response = self.client.post(url, details, format='json')
        self.assertEqual(response.status_code, 201, response.data)
        self.assertIn('access', response.data['tokens'])
        self.client.credentials(HTTP_AUTHORIZATION='Bearer ' + response.data['tokens']['access'])
        profile = self.client.get(reverse('user-profile'))
        self.assertEqual(profile.status_code, 200)
        self.assertEqual(profile.data['username'], details['username'])
        self.client.credentials()
        credentials = {'username': details['username'], 'password': details['password']}
        self.assertEqual(self.client.post(reverse('user-login'), credentials).status_code, 200)
        credentials['password'] = 'incorrect'
        self.assertEqual(self.client.post(reverse('user-login'), credentials).status_code, 401)
        details.update(username='seconduser', email='second@example.org')
        duplicate = self.client.post(url, details, format='json')
        self.assertEqual(duplicate.status_code, 400)
        self.assertIn('phone_number', duplicate.data)
