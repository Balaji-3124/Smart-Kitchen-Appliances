
from django.test import TestCase
from rest_framework.test import APIClient

from .models import WebsiteSettings


class WebsiteSettingsAPITestCase(TestCase):

    def setUp(self):
        self.client = APIClient()
        self.url = "/api/settings/"

    def test_settings_api_returns_200(self):
        response = self.client.get(self.url)

        self.assertEqual(response.status_code, 200)

    def test_settings_record_is_created_automatically(self):
        self.assertEqual(WebsiteSettings.objects.count(), 0)

        response = self.client.get(self.url)

        self.assertEqual(response.status_code, 200)
        self.assertEqual(WebsiteSettings.objects.count(), 1)

    def test_settings_record_is_not_duplicated(self):
        self.client.get(self.url)
        self.client.get(self.url)

        self.assertEqual(WebsiteSettings.objects.count(), 1)

    def test_settings_api_is_publicly_accessible(self):
        response = self.client.get(self.url)

        self.assertEqual(response.status_code, 200)

    def test_settings_api_returns_existing_settings(self):
        settings = WebsiteSettings.objects.create(
            pk=1,
            site_name="Smart Kitchen Appliances",
        )

        response = self.client.get(self.url)

        self.assertEqual(response.status_code, 200)
        self.assertEqual(
            response.data["site_name"],
            settings.site_name,
        )
