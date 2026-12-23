
from unittest.mock import patch

from django.core import mail
from django.test import TestCase, override_settings

from rest_framework.test import APIClient

from .models import ContactInquiry
from .views import ContactInquiryCreateView


class ContactInquiryTestSetup:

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


class ContactInquiryAPITestCase(ContactInquiryTestSetup, TestCase):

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


@override_settings(
    EMAIL_BACKEND="django.core.mail.backends.locmem.EmailBackend",
    DEFAULT_FROM_EMAIL="noreply@example.com",
    CONTACT_NOTIFICATION_EMAIL="admin@example.com",
)
class ContactInquiryEmailTests(ContactInquiryTestSetup, TestCase):

    def setUp(self):
        super().setUp()
        mail.outbox = []

    def test_customer_confirmation_email_sent(self):
        response = self.client.post(
            self.url,
            self.valid_data,
            format="json",
        )

        self.assertEqual(response.status_code, 201)
        self.assertEqual(len(mail.outbox), 2)

        customer_email = mail.outbox[0]

        self.assertEqual(
            customer_email.to,
            ["customer@example.com"],
        )

        self.assertIn(
            "We received your enquiry",
            customer_email.subject,
        )

        self.assertIn(
            "successfully received",
            customer_email.body,
        )

    def test_admin_notification_email_sent(self):
        self.client.post(
            self.url,
            self.valid_data,
            format="json",
        )

        self.assertEqual(len(mail.outbox), 2)

        admin_email = mail.outbox[1]

        self.assertEqual(
            admin_email.to,
            ["admin@example.com"],
        )

        self.assertIn(
            "New Contact Enquiry",
            admin_email.subject,
        )

        self.assertIn(
            "Test Customer",
            admin_email.body,
        )

        self.assertEqual(
            admin_email.reply_to,
            ["customer@example.com"],
        )

    def test_contact_submission_succeeds_if_email_fails(self):
        with patch(
            "inquiries.emails.EmailMessage.send",
            side_effect=Exception("Email server unavailable"),
        ):
            response = self.client.post(
                self.url,
                self.valid_data,
                format="json",
            )

        self.assertEqual(response.status_code, 201)
        self.assertEqual(ContactInquiry.objects.count(), 1)

    def test_admin_email_skipped_when_not_configured(self):
        with override_settings(CONTACT_NOTIFICATION_EMAIL=""):
            response = self.client.post(
                self.url,
                self.valid_data,
                format="json",
            )

        self.assertEqual(response.status_code, 201)
        self.assertEqual(len(mail.outbox), 1)

        self.assertEqual(
            mail.outbox[0].to,
            ["customer@example.com"],
        )
