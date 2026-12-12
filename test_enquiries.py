import os
import unittest
from unittest import mock

import enquiries


def valid(**overrides):
    data = {'name': 'Siti Aminah', 'phone': '012-345 6789', 'email': '', 'location': 'Bangsar, KL',
            'property_type': 'Condominium / apartment', 'scope': 'Kitchen', 'budget': 'RM30k – RM60k',
            'timeline': '1–3 months', 'message': 'L-shaped kitchen', 'consent': True}
    data.update(overrides)
    return data


class EnquiryTests(unittest.TestCase):
    def setUp(self):
        enquiries._recent.clear()

    def test_clean_normalises_malaysian_phone(self):
        self.assertEqual(enquiries.clean(valid())['phone'], '+60123456789')
        self.assertEqual(enquiries.clean(valid(phone='+6011-2345 6789'))['phone'], '+601123456789')
        self.assertEqual(enquiries.clean(valid(phone='03-2141 1234'))['phone'], '+60321411234')

    def test_rejects_invalid_input(self):
        for bad in [valid(phone='12345'), valid(name=''), valid(consent=False), valid(property_type='Castle'),
                    valid(email='not-an-email'), valid(company_website='spam.example'), valid(message='x' * 2001)]:
            with self.assertRaises(enquiries.EnquiryError):
                enquiries.clean(bad)

    def test_rate_limit(self):
        for _ in range(enquiries.LIMIT):
            self.assertFalse(enquiries.rate_limited('1.2.3.4', now=100))
        self.assertTrue(enquiries.rate_limited('1.2.3.4', now=101))
        self.assertFalse(enquiries.rate_limited('1.2.3.4', now=100 + enquiries.WINDOW + 1))

    def test_local_store_and_reference(self):
        stored = []
        with mock.patch.dict(os.environ, {'LEAD_WEBHOOK_URL': '', 'VERCEL': ''}):
            record = enquiries.submit(valid(estimate={'property_type': 'Condominium / apartment', 'scope': 'Standard',
                                                      'size_sqft': 900, 'kitchens': 1, 'bathrooms': 1, 'low': 68000, 'high': 135000}),
                                      ip='5.6.7.8', store=stored.append)
        self.assertRegex(record['reference'], r'^ENQ-\d{6}-[0-9A-F]{4}$')
        self.assertEqual(stored[0]['estimate']['low'], 68000)
        self.assertIn('RM68,000', enquiries.summary(record))

    def test_vercel_without_webhook_is_unavailable(self):
        with mock.patch.dict(os.environ, {'LEAD_WEBHOOK_URL': '', 'VERCEL': '1'}):
            with self.assertRaises(enquiries.DeliveryUnavailable):
                enquiries.submit(valid(), ip='9.9.9.9', store=lambda r: None)

    def test_webhook_delivery(self):
        sent = {}

        class Response:
            status = 200
            def __enter__(self): return self
            def __exit__(self, *a): return False

        def fake_urlopen(request, timeout):
            sent['url'], sent['headers'] = request.full_url, dict(request.header_items())
            return Response()

        with mock.patch.dict(os.environ, {'LEAD_WEBHOOK_URL': 'https://hooks.example/lead', 'LEAD_WEBHOOK_SECRET': 's3', 'VERCEL': '1'}), \
                mock.patch('urllib.request.urlopen', fake_urlopen):
            enquiries.submit(valid(), ip='8.8.8.8')
        self.assertEqual(sent['url'], 'https://hooks.example/lead')
        self.assertEqual(sent['headers']['X-lead-secret'], 's3')


if __name__ == '__main__':
    unittest.main()
