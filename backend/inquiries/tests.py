from unittest.mock import patch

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

    def setUp(self):
        super().setUp()
        self.email_patch = patch(
            "inquiries.emails.send_sendgrid_email"
        )
        self.email_patch.start()
        self.addCleanup(self.email_patch.stop)

    def test_valid_contact_submission(self):
        response = self.client.post(
            self.url, self.valid_data, format="json"
        )

        self.assertEqual(response.status_code, 201)
        self.assertEqual(ContactInquiry.objects.count(), 1)

    def test_contact_inquiry_saved_correctly(self):
        self.client.post(
            self.url, self.valid_data, format="json"
        )

        inquiry = ContactInquiry.objects.first()

        self.assertEqual(inquiry.name, "Test Customer")
        self.assertEqual(inquiry.email, "customer@example.com")
        self.assertEqual(inquiry.subject, "Product Enquiry")
        self.assertEqual(inquiry.status, "new")

    def test_missing_required_fields(self):
        response = self.client.post(
            self.url, {}, format="json"
        )

        self.assertEqual(response.status_code, 400)
        self.assertEqual(ContactInquiry.objects.count(), 0)

    def test_invalid_email(self):
        data = self.valid_data.copy()
        data["email"] = "invalid-email"

        response = self.client.post(
            self.url, data, format="json"
        )

        self.assertEqual(response.status_code, 400)

    def test_empty_message(self):
        data = self.valid_data.copy()
        data["message"] = ""

        response = self.client.post(
            self.url, data, format="json"
        )

        self.assertEqual(response.status_code, 400)
        self.assertEqual(ContactInquiry.objects.count(), 0)

    def test_empty_name(self):
        data = self.valid_data.copy()
        data["name"] = ""

        response = self.client.post(
            self.url, data, format="json"
        )

        self.assertEqual(response.status_code, 400)

    def test_empty_subject(self):
        data = self.valid_data.copy()
        data["subject"] = ""

        response = self.client.post(
            self.url, data, format="json"
        )

        self.assertEqual(response.status_code, 400)


@override_settings(
    DEFAULT_FROM_EMAIL="noreply@example.com",
    CONTACT_NOTIFICATION_EMAIL="admin@example.com",
)
class ContactInquiryEmailTests(ContactInquiryTestSetup, TestCase):

    def test_customer_confirmation_email_sent(self):
        with patch("inquiries.emails.send_sendgrid_email") as send:
            response = self.client.post(
                self.url, self.valid_data, format="json"
            )

        self.assertEqual(response.status_code, 201)
        self.assertEqual(send.call_count, 2)

        customer = send.call_args_list[0].kwargs
        self.assertEqual(customer["to_email"], "customer@example.com")
        self.assertIn("We received your enquiry", customer["subject"])
        self.assertIn("Test Customer", customer["body"])

    def test_admin_notification_email_sent(self):
        with patch("inquiries.emails.send_sendgrid_email") as send:
            response = self.client.post(
                self.url, self.valid_data, format="json"
            )

        self.assertEqual(response.status_code, 201)
        self.assertEqual(send.call_count, 2)

        admin = send.call_args_list[1].kwargs
        self.assertEqual(admin["to_email"], "admin@example.com")
        self.assertIn("New Contact Enquiry", admin["subject"])
        self.assertIn("Test Customer", admin["body"])
        self.assertEqual(admin["reply_to"], "customer@example.com")

    def test_contact_submission_succeeds_if_email_fails(self):
        with patch(
            "inquiries.emails.send_sendgrid_email",
            side_effect=Exception("Email server unavailable"),
        ) as send, self.assertLogs("inquiries.emails", level="ERROR"):
            response = self.client.post(
                self.url, self.valid_data, format="json"
            )

        self.assertEqual(response.status_code, 201)
        self.assertEqual(ContactInquiry.objects.count(), 1)
        self.assertEqual(send.call_count, 2)

    @override_settings(CONTACT_NOTIFICATION_EMAIL="")
    def test_admin_email_skipped_when_not_configured(self):
        with patch("inquiries.emails.send_sendgrid_email") as send:
            response = self.client.post(
                self.url, self.valid_data, format="json"
            )

        self.assertEqual(response.status_code, 201)
        send.assert_called_once()
        self.assertEqual(
            send.call_args.kwargs["to_email"],
            "customer@example.com",
        )