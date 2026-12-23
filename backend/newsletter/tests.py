
from django.test import TestCase
from rest_framework.test import APIClient

from .models import NewsletterSubscriber
from .views import (
    NewsletterSubscribeView,
    NewsletterUnsubscribeView,
    generate_unsubscribe_token,
)


class NewsletterAPITestCase(TestCase):

    @classmethod
    def setUpClass(cls):
        super().setUpClass()

        cls.original_subscribe_throttle = (
            NewsletterSubscribeView.throttle_classes
        )

        cls.original_unsubscribe_throttle = (
            NewsletterUnsubscribeView.throttle_classes
        )

        NewsletterSubscribeView.throttle_classes = []
        NewsletterUnsubscribeView.throttle_classes = []

    @classmethod
    def tearDownClass(cls):
        NewsletterSubscribeView.throttle_classes = (
            cls.original_subscribe_throttle
        )

        NewsletterUnsubscribeView.throttle_classes = (
            cls.original_unsubscribe_throttle
        )

        super().tearDownClass()

    def setUp(self):
        self.client = APIClient()

        self.subscribe_url = "/api/newsletter/subscribe/"
        self.unsubscribe_url = "/api/newsletter/unsubscribe/"

        self.email = "customer@example.com"

    # Subscribe Tests

    def test_new_subscription(self):
        response = self.client.post(
            self.subscribe_url,
            {"email": self.email},
            format="json",
        )

        self.assertEqual(response.status_code, 201)

        self.assertTrue(
            NewsletterSubscriber.objects.filter(
                email=self.email,
                is_active=True,
            ).exists()
        )

    def test_duplicate_subscription(self):
        NewsletterSubscriber.objects.create(
            email=self.email,
            is_active=True,
        )

        response = self.client.post(
            self.subscribe_url,
            {"email": self.email},
            format="json",
        )

        self.assertEqual(response.status_code, 200)

        self.assertEqual(
            response.data["message"],
            "This email is already subscribed.",
        )

    def test_unsubscribed_user_can_reactivate(self):
        NewsletterSubscriber.objects.create(
            email=self.email,
            is_active=False,
        )

        response = self.client.post(
            self.subscribe_url,
            {"email": self.email},
            format="json",
        )

        self.assertEqual(response.status_code, 200)

        subscriber = NewsletterSubscriber.objects.get(
            email=self.email
        )

        self.assertTrue(subscriber.is_active)

    def test_invalid_email(self):
        response = self.client.post(
            self.subscribe_url,
            {"email": "invalid-email"},
            format="json",
        )

        self.assertEqual(response.status_code, 400)

    def test_missing_email(self):
        response = self.client.post(
            self.subscribe_url,
            {},
            format="json",
        )

        self.assertEqual(response.status_code, 400)

    # Unsubscribe Tests

    def test_successful_unsubscribe(self):
        NewsletterSubscriber.objects.create(
            email=self.email,
            is_active=True,
        )

        token = generate_unsubscribe_token(self.email)

        response = self.client.post(
            self.unsubscribe_url,
            {"token": token},
            format="json",
        )

        self.assertEqual(response.status_code, 200)

        subscriber = NewsletterSubscriber.objects.get(
            email=self.email
        )

        self.assertFalse(subscriber.is_active)

    def test_already_unsubscribed(self):
        NewsletterSubscriber.objects.create(
            email=self.email,
            is_active=False,
        )

        token = generate_unsubscribe_token(self.email)

        response = self.client.post(
            self.unsubscribe_url,
            {"token": token},
            format="json",
        )

        self.assertEqual(response.status_code, 200)

        self.assertEqual(
            response.data["message"],
            "Email is already unsubscribed.",
        )

    def test_unsubscribe_unknown_email(self):
        token = generate_unsubscribe_token(
            "unknown@example.com"
        )

        response = self.client.post(
            self.unsubscribe_url,
            {"token": token},
            format="json",
        )

        self.assertEqual(response.status_code, 404)

    def test_unsubscribe_without_token(self):
        response = self.client.post(
            self.unsubscribe_url,
            {},
            format="json",
        )

        self.assertEqual(response.status_code, 400)

    def test_unsubscribe_with_invalid_token(self):
        response = self.client.post(
            self.unsubscribe_url,
            {"token": "invalid-token"},
            format="json",
        )

        self.assertEqual(response.status_code, 400)
