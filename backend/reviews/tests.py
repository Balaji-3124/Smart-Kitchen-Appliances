
from django.test import TestCase
from rest_framework.test import APIClient

from catalog.models import Category, Brand, Product
from reviews.models import ProductReview
from rest_framework.test import APIClient
from reviews.views import ProductReviewCreateView

class ProductReviewAPITestCase(TestCase):
    
    @classmethod
    def setUpClass(cls):
        super().setUpClass()
        cls.original_throttle_classes = (
            ProductReviewCreateView.throttle_classes
        )
        ProductReviewCreateView.throttle_classes = []

    @classmethod
    def tearDownClass(cls):
        ProductReviewCreateView.throttle_classes = (
            cls.original_throttle_classes
        )
        super().tearDownClass()

    def setUp(self):
        self.client = APIClient()

        self.category = Category.objects.create(
            name="Test Category",
            slug="test-category",
        )

        self.brand = Brand.objects.create(
            name="Test Brand",
            slug="test-brand",
        )

        self.product = Product.objects.create(
            name="Test Product",
            slug="test-product",
            category=self.category,
            brand=self.brand,
            short_description="Test product description",
            description="Test product details",
            price=1000,
            original_price=1200,
            status="published",
        )

        self.submit_url = "/api/reviews/submit/"
        self.list_url = f"/api/products/{self.product.id}/reviews/"

        self.valid_data = {
            "product": self.product.id,
            "reviewer_name": "Test Customer",
            "reviewer_email": "customer@example.com",
            "rating": 5,
            "title": "Excellent Product",
            "review": "This product is very good.",
        }

    def test_valid_review_submission(self):
        response = self.client.post(
            self.submit_url,
            self.valid_data,
            format="json",
        )

        self.assertEqual(response.status_code, 201)
        self.assertEqual(
            ProductReview.objects.count(),
            1,
        )
        self.assertEqual(
            ProductReview.objects.first().status,
            "pending",
        )

    def test_invalid_rating(self):
        data = self.valid_data.copy()
        data["rating"] = 6

        response = self.client.post(
            self.submit_url,
            data,
            format="json",
        )

        self.assertEqual(response.status_code, 400)

    def test_missing_required_fields(self):
        data = {
            "product": self.product.id,
            "reviewer_name": "Test Customer",
            "rating": 5,
        }

        response = self.client.post(
            self.submit_url,
            data,
            format="json",
        )

        self.assertEqual(response.status_code, 400)
        self.assertIn("reviewer_email", response.data)
        self.assertIn("title", response.data)
        self.assertIn("review", response.data)

    def test_invalid_product_id(self):
        data = self.valid_data.copy()
        data["product"] = 99999

        response = self.client.post(
            self.submit_url,
            data,
            format="json",
        )

        self.assertEqual(response.status_code, 400)

    def test_duplicate_review_prevention(self):
        self.client.post(
            self.submit_url,
            self.valid_data,
            format="json",
        )

        response = self.client.post(
            self.submit_url,
            self.valid_data,
            format="json",
        )

        self.assertEqual(response.status_code, 400)
        self.assertEqual(
            ProductReview.objects.count(),
            1,
        )

    def test_case_insensitive_email_duplicate(self):
        self.client.post(
            self.submit_url,
            self.valid_data,
            format="json",
        )

        data = self.valid_data.copy()
        data["reviewer_email"] = "CUSTOMER@EXAMPLE.COM"

        response = self.client.post(
            self.submit_url,
            data,
            format="json",
        )

        self.assertEqual(response.status_code, 400)
        self.assertEqual(
            ProductReview.objects.count(),
            1,
        )

    def test_customer_cannot_approve_own_review(self):
        data = self.valid_data.copy()
        data["status"] = "approved"

        response = self.client.post(
            self.submit_url,
            data,
            format="json",
        )

        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.data["status"], "pending")

    def test_public_api_shows_approved_reviews_only(self):
        ProductReview.objects.create(
            product=self.product,
            reviewer_name="Approved Customer",
            reviewer_email="approved@example.com",
            rating=5,
            title="Good Product",
            review="Very good product.",
            status="approved",
        )

        ProductReview.objects.create(
            product=self.product,
            reviewer_name="Pending Customer",
            reviewer_email="pending@example.com",
            rating=4,
            title="Waiting Review",
            review="Waiting for approval.",
            status="pending",
        )

        response = self.client.get(self.list_url)

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["count"], 1)
        self.assertEqual(
            response.data["results"][0]["reviewer_name"],
            "Approved Customer",
        )

    def test_public_api_does_not_expose_email(self):
        ProductReview.objects.create(
            product=self.product,
            reviewer_name="Approved Customer",
            reviewer_email="private@example.com",
            rating=5,
            title="Good Product",
            review="Very good product.",
            status="approved",
        )

        response = self.client.get(self.list_url)

        self.assertEqual(response.status_code, 200)
        self.assertNotIn(
            "reviewer_email",
            response.data["results"][0],
        )
