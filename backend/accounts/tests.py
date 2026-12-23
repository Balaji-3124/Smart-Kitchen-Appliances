
from django.contrib.auth import get_user_model
from django.contrib.auth.tokens import default_token_generator
from django.core.cache import cache
from django.test import TestCase
from django.utils.encoding import force_bytes
from django.utils.http import urlsafe_base64_encode

from rest_framework.test import APIClient

from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.token_blacklist.models import (
    BlacklistedToken,
)

from .models import CustomerProfile
from newsletter.models import NewsletterSubscriber
from unittest.mock import patch
from django.test import override_settings

User = get_user_model()


class CustomerRegistrationTests(TestCase):

    def setUp(self):
        cache.clear()

        self.client = APIClient()
        self.url = "/api/accounts/register/"

        self.data = {
            "full_name": "Test Customer",
            "email": "customer@example.com",
            "password": "StrongPass123!",
            "confirm_password": "StrongPass123!",
        }

    def test_customer_registration_success(self):
        response = self.client.post(
            self.url,
            self.data,
            format="json",
        )

        self.assertEqual(response.status_code, 201)

        self.assertTrue(
            User.objects.filter(
                email="customer@example.com"
            ).exists()
        )

    def test_password_is_hashed(self):
        self.client.post(
            self.url,
            self.data,
            format="json",
        )

        user = User.objects.get(
            email="customer@example.com"
        )

        self.assertNotEqual(
            user.password,
            self.data["password"],
        )

        self.assertTrue(
            user.check_password(self.data["password"])
        )

    def test_customer_profile_created(self):
        self.client.post(
            self.url,
            self.data,
            format="json",
        )

        user = User.objects.get(
            email="customer@example.com"
        )

        self.assertTrue(
            CustomerProfile.objects.filter(
                user=user
            ).exists()
        )

    def test_password_mismatch(self):
        data = self.data.copy()
        data["confirm_password"] = "DifferentPass123!"

        response = self.client.post(
            self.url,
            data,
            format="json",
        )

        self.assertEqual(response.status_code, 400)

        self.assertFalse(
            User.objects.filter(
                email="customer@example.com"
            ).exists()
        )

    def test_duplicate_email(self):
        self.client.post(
            self.url,
            self.data,
            format="json",
        )

        response = self.client.post(
            self.url,
            self.data,
            format="json",
        )

        self.assertEqual(response.status_code, 400)

    def test_missing_fields(self):
        response = self.client.post(
            self.url,
            {},
            format="json",
        )

        self.assertEqual(response.status_code, 400)

    def test_empty_full_name(self):
        data = self.data.copy()
        data["full_name"] = "   "

        response = self.client.post(
            self.url,
            data,
            format="json",
        )

        self.assertEqual(response.status_code, 400)


    def test_registration_with_newsletter_consent(self):
        data = self.data.copy()
        data["subscribe_newsletter"] = True

        response = self.client.post(
            self.url,
            data,
            format="json",
        )

        self.assertEqual(response.status_code, 201)

        self.assertTrue(
            NewsletterSubscriber.objects.filter(
                email="customer@example.com",
                is_active=True,
            ).exists()
        )

    def test_registration_without_newsletter_consent(self):
        data = self.data.copy()
        data["subscribe_newsletter"] = False

        response = self.client.post(
            self.url,
            data,
            format="json",
        )

        self.assertEqual(response.status_code, 201)

        self.assertFalse(
            NewsletterSubscriber.objects.filter(
                email="customer@example.com"
            ).exists()
        )

    def test_registration_does_not_duplicate_existing_subscriber(self):
        NewsletterSubscriber.objects.create(
            email="customer@example.com",
            is_active=True,
        )

        data = self.data.copy()
        data["subscribe_newsletter"] = True

        response = self.client.post(
            self.url,
            data,
            format="json",
        )

        self.assertEqual(response.status_code, 201)

        self.assertEqual(
            NewsletterSubscriber.objects.filter(
                email="customer@example.com"
            ).count(),
            1,
        )

    def test_registration_reactivates_unsubscribed_email(self):
        NewsletterSubscriber.objects.create(
            email="customer@example.com",
            is_active=False,
        )

        data = self.data.copy()
        data["subscribe_newsletter"] = True

        response = self.client.post(
            self.url,
            data,
            format="json",
        )

        self.assertEqual(response.status_code, 201)

        subscriber = NewsletterSubscriber.objects.get(
            email="customer@example.com"
        )

        self.assertTrue(subscriber.is_active)


class PasswordResetTests(TestCase):

    def setUp(self):
        cache.clear()

        self.client = APIClient()

        self.user = User.objects.create_user(
            username="resetcustomer",
            email="reset@example.com",
            password="OldStrongPass123!",
            first_name="Reset",
        )

        self.uid = urlsafe_base64_encode(
            force_bytes(self.user.pk)
        )

        self.token = default_token_generator.make_token(
            self.user
        )

        self.url = (
            f"/api/accounts/reset-password/"
            f"{self.uid}/{self.token}/"
        )

        self.data = {
            "new_password": "NewStrongPass123!",
            "confirm_password": "NewStrongPass123!",
        }

    def test_password_reset_success(self):
        response = self.client.post(
            self.url,
            self.data,
            format="json",
        )

        self.assertEqual(response.status_code, 200)

        self.user.refresh_from_db()

        self.assertTrue(
            self.user.check_password("NewStrongPass123!")
        )

    def test_password_reset_mismatch(self):
        data = self.data.copy()
        data["confirm_password"] = "DifferentPass123!"

        response = self.client.post(
            self.url,
            data,
            format="json",
        )

        self.assertEqual(response.status_code, 400)

    def test_password_reset_invalid_token(self):
        invalid_url = (
            f"/api/accounts/reset-password/"
            f"{self.uid}/invalid-token/"
        )

        response = self.client.post(
            invalid_url,
            self.data,
            format="json",
        )

        self.assertEqual(response.status_code, 400)

    def test_password_reset_short_password(self):
        data = {
            "new_password": "123",
            "confirm_password": "123",
        }

        response = self.client.post(
            self.url,
            data,
            format="json",
        )

        self.assertEqual(response.status_code, 400)

    def test_password_reset_blacklists_existing_refresh_token(self):
        refresh = RefreshToken.for_user(self.user)
        refresh_jti = refresh["jti"]

        response = self.client.post(
            self.url,
            self.data,
            format="json",
        )

        self.assertEqual(response.status_code, 200)

        self.assertTrue(
            BlacklistedToken.objects.filter(
                token__jti=refresh_jti
            ).exists()
        )

    def test_password_reset_token_cannot_be_reused(self):
        response = self.client.post(
            self.url,
            self.data,
            format="json",
        )

        self.assertEqual(response.status_code, 200)

        second_response = self.client.post(
            self.url,
            self.data,
            format="json",
        )

        self.assertEqual(second_response.status_code, 400)


class ChangePasswordTests(TestCase):

    def setUp(self):
        cache.clear()

        self.client = APIClient()
        self.url = "/api/accounts/change-password/"

        self.user = User.objects.create_user(
            username="passwordcustomer",
            email="password@example.com",
            password="OldStrongPass123!",
        )

        self.data = {
            "current_password": "OldStrongPass123!",
            "new_password": "NewStrongPass123!",
            "confirm_password": "NewStrongPass123!",
        }

        self.client.force_authenticate(user=self.user)

    def test_change_password_success(self):
        response = self.client.post(
            self.url,
            self.data,
            format="json",
        )

        self.assertEqual(response.status_code, 200)

        self.user.refresh_from_db()

        self.assertTrue(
            self.user.check_password("NewStrongPass123!")
        )

    def test_wrong_current_password(self):
        data = self.data.copy()
        data["current_password"] = "WrongPassword123!"

        response = self.client.post(
            self.url,
            data,
            format="json",
        )

        self.assertEqual(response.status_code, 400)

        self.user.refresh_from_db()

        self.assertTrue(
            self.user.check_password("OldStrongPass123!")
        )

    def test_new_password_mismatch(self):
        data = self.data.copy()
        data["confirm_password"] = "DifferentPass123!"

        response = self.client.post(
            self.url,
            data,
            format="json",
        )

        self.assertEqual(response.status_code, 400)

    def test_refresh_token_blacklisted_after_password_change(self):
        refresh = RefreshToken.for_user(self.user)
        refresh_jti = refresh["jti"]

        response = self.client.post(
            self.url,
            self.data,
            format="json",
        )

        self.assertEqual(response.status_code, 200)

        self.assertTrue(
            BlacklistedToken.objects.filter(
                token__jti=refresh_jti
            ).exists()
        )

    def test_unauthenticated_user_cannot_change_password(self):
        self.client.force_authenticate(user=None)

        response = self.client.post(
            self.url,
            self.data,
            format="json",
        )

        self.assertEqual(response.status_code, 401)


class AccountSecurityAndProfileTests(TestCase):

    def setUp(self):
        cache.clear()

        self.client = APIClient()

        self.user = User.objects.create_user(
            username="securitycustomer",
            email="security@example.com",
            password="OldStrongPass123!",
            first_name="Security",
        )

        CustomerProfile.objects.create(
            user=self.user
        )

    def test_login_success(self):
        response = self.client.post(
            "/api/accounts/login/",
            {
                "email": "security@example.com",
                "password": "OldStrongPass123!",
            },
            format="json",
        )

        self.assertEqual(response.status_code, 200)
        self.assertIn("access", response.data)
        self.assertIn("refresh", response.data)

    def test_login_wrong_password(self):
        response = self.client.post(
            "/api/accounts/login/",
            {
                "email": "security@example.com",
                "password": "WrongPassword123!",
            },
            format="json",
        )

        self.assertEqual(response.status_code, 401)

    def test_login_unknown_email(self):
        response = self.client.post(
            "/api/accounts/login/",
            {
                "email": "unknown@example.com",
                "password": "OldStrongPass123!",
            },
            format="json",
        )

        self.assertEqual(response.status_code, 401)

    def test_profile_requires_authentication(self):
        response = self.client.get(
            "/api/accounts/profile/"
        )

        self.assertEqual(response.status_code, 401)

    def test_profile_retrieval(self):
        self.client.force_authenticate(
            user=self.user
        )

        response = self.client.get(
            "/api/accounts/profile/"
        )

        self.assertEqual(response.status_code, 200)
        self.assertIn("profile_picture", response.data)
        self.assertIn("phone", response.data)

    def test_profile_update(self):
        self.client.force_authenticate(
            user=self.user
        )

        response = self.client.patch(
            "/api/accounts/profile/",
            {"phone": "9876543210"},
            format="json",
        )

        self.assertEqual(response.status_code, 200)

        self.user.customer_profile.refresh_from_db()

        self.assertEqual(
            self.user.customer_profile.phone,
            "9876543210",
        )

    def test_profile_created_if_missing(self):
        self.user.customer_profile.delete()

        self.client.force_authenticate(
            user=self.user
        )

        response = self.client.get(
            "/api/accounts/profile/"
        )

        self.assertEqual(response.status_code, 200)

        self.assertTrue(
            CustomerProfile.objects.filter(
                user=self.user
            ).exists()
        )

    def test_logout_blacklists_refresh_token(self):
        refresh = RefreshToken.for_user(self.user)
        refresh_jti = refresh["jti"]

        response = self.client.post(
            "/api/accounts/logout/",
            {"refresh": str(refresh)},
            format="json",
        )

        self.assertEqual(response.status_code, 200)

        self.assertTrue(
            BlacklistedToken.objects.filter(
                token__jti=refresh_jti
            ).exists()
        )

    def test_forgot_password_returns_generic_response_for_unknown_email(self):
        response = self.client.post(
            "/api/accounts/forgot-password/",
            {"email": "unknown@example.com"},
            format="json",
        )

        self.assertEqual(response.status_code, 200)

        self.assertIn(
            "If an account exists",
            response.data["message"],
        )

    def test_forgot_password_returns_generic_response_for_existing_email(self):
        response = self.client.post(
            "/api/accounts/forgot-password/",
            {"email": "security@example.com"},
            format="json",
        )

        self.assertEqual(response.status_code, 200)

        self.assertIn(
            "If an account exists",
            response.data["message"],
        )


@override_settings(GOOGLE_CLIENT_ID="test-google-client-id")
class GoogleLoginTests(TestCase):

    def setUp(self):
        cache.clear()

        self.client = APIClient()
        self.url = "/api/accounts/google/"

        self.google_data = {
            "email": "google@example.com",
            "email_verified": True,
            "name": "Google Customer",
            "given_name": "Google",
            "family_name": "Customer",
        }

        self.data = {
            "credential": "mock-google-token",
            "subscribe_newsletter": False,
        }

    @patch("accounts.serializers.id_token.verify_oauth2_token")
    def test_google_login_creates_new_user(self, mock_verify):

        mock_verify.return_value = self.google_data

        response = self.client.post(
            self.url,
            self.data,
            format="json",
        )

        self.assertEqual(response.status_code, 200)
        self.assertIn("access", response.data)
        self.assertIn("refresh", response.data)

        user = User.objects.get(
            email="google@example.com"
        )

        self.assertTrue(user.has_usable_password() is False)

        self.assertTrue(
            CustomerProfile.objects.filter(
                user=user
            ).exists()
        )

    @patch("accounts.serializers.id_token.verify_oauth2_token")
    def test_google_login_existing_user(self, mock_verify):

        existing_user = User.objects.create_user(
            username="googleexisting",
            email="google@example.com",
            password="ExistingPass123!",
        )

        mock_verify.return_value = self.google_data

        response = self.client.post(
            self.url,
            self.data,
            format="json",
        )

        self.assertEqual(response.status_code, 200)
        self.assertIn("access", response.data)

        existing_user.refresh_from_db()

        self.assertTrue(
            existing_user.check_password("ExistingPass123!")
        )

        self.assertEqual(
            User.objects.filter(
                email="google@example.com"
            ).count(),
            1,
        )

    @patch("accounts.serializers.id_token.verify_oauth2_token")
    def test_google_login_invalid_token(self, mock_verify):

        mock_verify.side_effect = ValueError(
            "Invalid token"
        )

        response = self.client.post(
            self.url,
            self.data,
            format="json",
        )

        self.assertEqual(response.status_code, 400)

        self.assertFalse(
            User.objects.filter(
                email="google@example.com"
            ).exists()
        )

    @patch("accounts.serializers.id_token.verify_oauth2_token")
    def test_google_login_unverified_email(self, mock_verify):

        google_data = self.google_data.copy()
        google_data["email_verified"] = False

        mock_verify.return_value = google_data

        response = self.client.post(
            self.url,
            self.data,
            format="json",
        )

        self.assertEqual(response.status_code, 400)

        self.assertFalse(
            User.objects.filter(
                email="google@example.com"
            ).exists()
        )

    @patch("accounts.serializers.id_token.verify_oauth2_token")
    def test_google_login_newsletter_opt_in(self, mock_verify):

        mock_verify.return_value = self.google_data

        data = self.data.copy()
        data["subscribe_newsletter"] = True

        response = self.client.post(
            self.url,
            data,
            format="json",
        )

        self.assertEqual(response.status_code, 200)

        self.assertTrue(
            NewsletterSubscriber.objects.filter(
                email="google@example.com",
                is_active=True,
            ).exists()
        )

    @patch("accounts.serializers.id_token.verify_oauth2_token")
    def test_google_login_without_newsletter_consent(self, mock_verify):

        mock_verify.return_value = self.google_data

        data = self.data.copy()
        data["subscribe_newsletter"] = False

        response = self.client.post(
            self.url,
            data,
            format="json",
        )

        self.assertEqual(response.status_code, 200)

        self.assertFalse(
            NewsletterSubscriber.objects.filter(
                email="google@example.com"
            ).exists()
        )
