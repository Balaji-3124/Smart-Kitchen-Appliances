import uuid
from datetime import timedelta

from django.test import TestCase
from django.urls import reverse
from django.utils import timezone
from rest_framework.test import APIClient

from .models import (
    Brand, Category, Product, ProductDailyMetric, ProductEvent,
)


class CatalogAPITests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.category = Category.objects.create(
            name="Mixer Grinder", slug="mixer-grinder"
        )
        self.brand = Brand.objects.create(name="Example", slug="example")
        self.product = Product.objects.create(
            name="Example Mixer",
            slug="example-mixer",
            category=self.category,
            brand=self.brand,
            status=Product.Status.PUBLISHED,
            affiliate_url="https://www.amazon.in/dp/B012345678",
            specifications={"Power": "750 W", "Jars": "3"},
            pros=["Good performance"],
            cons=["Can be noisy"],
        )

    def test_product_api_does_not_expose_legacy_price_fields(self):
        response = self.client.get(reverse("product-list"))
        self.assertEqual(response.status_code, 200)
        result = response.data["results"][0]
        self.assertNotIn("price", result)
        self.assertNotIn("original_price", result)

    def test_featured_endpoint(self):
        self.product.is_featured = True
        self.product.save()
        response = self.client.get(reverse("featured-products"))
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["count"], 1)

    def test_best_seller_endpoint(self):
        self.product.is_best_seller = True
        self.product.save()
        response = self.client.get(reverse("best-seller-products"))
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["count"], 1)

    def test_offer_endpoint(self):
        self.product.is_on_offer = True
        self.product.save()
        response = self.client.get(reverse("offer-products"))
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["count"], 1)

    def test_view_tracking_deduplicates_same_visitor_per_day(self):
        visitor_id = str(uuid.uuid4())
        url = reverse("product-track-view", kwargs={"slug": self.product.slug})

        first = self.client.post(url, {"visitor_id": visitor_id}, format="json")
        second = self.client.post(url, {"visitor_id": visitor_id}, format="json")

        self.assertEqual(first.status_code, 200)
        self.assertTrue(first.data["tracked"])
        self.assertEqual(second.status_code, 200)
        self.assertFalse(second.data["tracked"])

        self.product.refresh_from_db()
        self.assertEqual(self.product.view_count, 1)
        self.assertEqual(
            ProductDailyMetric.objects.get(product=self.product).views, 1
        )
        self.assertEqual(
            ProductEvent.objects.filter(
                product=self.product,
                event_type=ProductEvent.EventType.VIEW,
            ).count(),
            1,
        )

    def test_click_tracking_counts_and_returns_affiliate_url(self):
        visitor_id = str(uuid.uuid4())
        url = reverse("product-track-click", kwargs={"slug": self.product.slug})

        response = self.client.post(
            url, {"visitor_id": visitor_id}, format="json"
        )

        self.assertEqual(response.status_code, 200)
        self.assertTrue(response.data["tracked"])
        self.assertEqual(response.data["affiliate_url"], self.product.affiliate_url)

        self.product.refresh_from_db()
        self.assertEqual(self.product.click_count, 1)

    def test_tracking_requires_valid_visitor_id(self):
        url = reverse("product-track-view", kwargs={"slug": self.product.slug})
        response = self.client.post(url, {"visitor_id": "not-a-uuid"}, format="json")
        self.assertEqual(response.status_code, 400)

    def test_most_viewed_uses_last_30_days(self):
        old_date = timezone.localdate() - timedelta(days=31)
        ProductDailyMetric.objects.create(
            product=self.product, date=old_date, views=100
        )
        response = self.client.get(reverse("most-viewed-products"))
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["results"][0]["views_30d"], 0)

    def test_popular_endpoint_uses_recent_metrics(self):
        ProductDailyMetric.objects.create(
            product=self.product,
            date=timezone.localdate(),
            views=10,
            affiliate_clicks=5,
        )
        response = self.client.get(reverse("popular-products"))
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["results"][0]["views_30d"], 10)
        self.assertEqual(response.data["results"][0]["clicks_30d"], 5)

    def test_archived_product_is_not_public(self):
        self.product.status = Product.Status.ARCHIVED
        self.product.save()
        response = self.client.get(
            reverse("product-detail", kwargs={"slug": self.product.slug})
        )
        self.assertEqual(response.status_code, 404)
