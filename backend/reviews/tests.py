
from django.contrib.auth.models import User
from django.test import TestCase

from rest_framework.test import APIClient

from accounts.models import CustomerProfile
from catalog.models import Category, Brand, Product
from reviews.models import ProductReview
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

        # Create customer account
        self.user = User.objects.create_user(
            username="testcustomer",
            email="customer@example.com",
            password="StrongPass123!",
            first_name="Test",
            last_name="Customer",
        )

        # Create customer profile
        CustomerProfile.objects.create(
            user=self.user,
            phone="9876543210",
        )

        # Authenticate customer
        self.client.force_authenticate(user=self.user)

        # Create category
        self.category = Category.objects.create(
            name="Test Category",
            slug="test-category",
        )

        # Create brand
        self.brand = Brand.objects.create(
            name="Test Brand",
            slug="test-brand",
        )

        # Create product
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

        self.list_url = (
            f"/api/products/{self.product.id}/reviews/"
        )

        self.valid_data = {
            "product": self.product.id,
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

        review = ProductReview.objects.first()

        self.assertEqual(review.status, "pending")
        self.assertEqual(review.user, self.user)
        self.assertEqual(review.reviewer_name, "Test Customer")
        self.assertEqual(
            review.reviewer_email,
            "customer@example.com",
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
        }

        response = self.client.post(
            self.submit_url,
            data,
            format="json",
        )

        self.assertEqual(response.status_code, 400)

        self.assertIn("rating", response.data)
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

        first_response = self.client.post(
            self.submit_url,
            self.valid_data,
            format="json",
        )

        self.assertEqual(first_response.status_code, 201)

        second_response = self.client.post(
            self.submit_url,
            self.valid_data,
            format="json",
        )

        self.assertEqual(second_response.status_code, 400)

        self.assertEqual(
            ProductReview.objects.count(),
            1,
        )

    def test_reviewer_identity_comes_from_account(self):

        data = self.valid_data.copy()

        # Attempt to submit fake customer identity
        data["reviewer_name"] = "Fake Customer"
        data["reviewer_email"] = "fake@example.com"

        response = self.client.post(
            self.submit_url,
            data,
            format="json",
        )

        self.assertEqual(response.status_code, 201)

        review = ProductReview.objects.first()

        self.assertEqual(review.reviewer_name, "Test Customer")
        self.assertEqual(
            review.reviewer_email,
            "customer@example.com",
        )

        self.assertEqual(review.user, self.user)

    def test_customer_cannot_approve_own_review(self):

        data = self.valid_data.copy()
        data["status"] = "approved"

        response = self.client.post(
            self.submit_url,
            data,
            format="json",
        )

        self.assertEqual(response.status_code, 201)

        self.assertEqual(
            response.data["status"],
            "pending",
        )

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

    def test_unauthenticated_customer_cannot_submit_review(self):

        self.client.force_authenticate(user=None)

        response = self.client.post(
            self.submit_url,
            self.valid_data,
            format="json",
        )

        self.assertEqual(response.status_code, 401)

        self.assertEqual(
            ProductReview.objects.count(),
            0,
        )
