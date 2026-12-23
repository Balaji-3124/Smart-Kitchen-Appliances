
from django.test import TestCase

from rest_framework.test import APIClient

from .models import ContactInquiry
from .views import ContactInquiryCreateView


class ContactInquiryAPITestCase(TestCase):

    @classmethod
    def setUpClass(cls):
        super().setUpClass()

        cls.original_throttle_classes = (
            ContactInquiryCreateView.throttle_classes
        )

        ContactInquiryCreateView.throttle_classes = []

    @classmethod
    def tearDownClass(cls):
        ContactInquiryCreateView.throttle_classes = (
            cls.original_throttle_classes
        )

        super().tearDownClass()

    def setUp(self):
        self.client = APIClient()
        self.url = "/api/contact/"

        self.valid_data = {
            "name": "Test Customer",
            "email": "customer@example.com",
            "phone": "9876543210",
            "subject": "Product Enquiry",
            "message": "I need more information about your products.",
        }

    def test_valid_contact_submission(self):
        response = self.client.post(
            self.url,
            self.valid_data,
            format="json",
        )

        self.assertEqual(response.status_code, 201)
        self.assertEqual(ContactInquiry.objects.count(), 1)

    def test_contact_inquiry_saved_correctly(self):
        self.client.post(
            self.url,
            self.valid_data,
            format="json",
        )

        inquiry = ContactInquiry.objects.first()

        self.assertEqual(inquiry.name, "Test Customer")
        self.assertEqual(inquiry.email, "customer@example.com")
        self.assertEqual(inquiry.subject, "Product Enquiry")
        self.assertEqual(inquiry.status, "new")

    def test_missing_required_fields(self):
        response = self.client.post(
            self.url,
            {},
            format="json",
        )

        self.assertEqual(response.status_code, 400)
        self.assertEqual(ContactInquiry.objects.count(), 0)

    def test_invalid_email(self):
        data = self.valid_data.copy()
        data["email"] = "invalid-email"

        response = self.client.post(
            self.url,
            data,
            format="json",
        )

        self.assertEqual(response.status_code, 400)

    def test_empty_message(self):
        data = self.valid_data.copy()
        data["message"] = ""

        response = self.client.post(
            self.url,
            data,
            format="json",
        )

        self.assertEqual(response.status_code, 400)
        self.assertEqual(ContactInquiry.objects.count(), 0)

    def test_empty_name(self):
        data = self.valid_data.copy()
        data["name"] = ""

        response = self.client.post(
            self.url,
            data,
            format="json",
        )

        self.assertEqual(response.status_code, 400)

    def test_empty_subject(self):
        data = self.valid_data.copy()
        data["subject"] = ""

        response = self.client.post(
            self.url,
            data,
            format="json",
        )

        self.assertEqual(response.status_code, 400)
