import json
import logging
import secrets
import hashlib
from datetime import timedelta
from urllib.request import Request, urlopen

from django.conf import settings
from django.core.cache import caches
from django.contrib.auth import get_user_model
from django.contrib.auth.hashers import make_password, check_password
from django.contrib.auth.tokens import default_token_generator
from django.db import transaction
from django.utils import timezone
from django.utils.encoding import force_bytes
from django.utils.http import (
    urlsafe_base64_encode,
    urlsafe_base64_decode,
)

from rest_framework import generics, serializers, status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.throttling import ScopedRateThrottle
from rest_framework_simplejwt.views import TokenViewBase
from rest_framework_simplejwt.token_blacklist.models import (
    OutstandingToken,
    BlacklistedToken,
)

from .models import CustomerProfile, EmailVerificationOTP
from .serializers import (
    CustomerRegistrationSerializer,
    CustomerProfileSerializer,
    EmailTokenObtainPairSerializer,
    GoogleLoginSerializer,
    ForgotPasswordSerializer,
    ResetPasswordSerializer,
    ChangePasswordSerializer,
)

User = get_user_model()
logger = logging.getLogger(__name__)

OTP_RESEND_SECONDS = 60
PASSWORD_RESET_SECONDS = 60

password_reset_cache = caches["password_reset"]


def send_mail(subject, message, from_email, recipient_list,
              fail_silently=False):
    payload = {
        "personalizations": [
            {"to": [{"email": email} for email in recipient_list]}
        ],
        "from": {
            "email": from_email or settings.DEFAULT_FROM_EMAIL,
            "name": "Smart Kitchen Appliances",
        },
        "subject": subject,
        "content": [{"type": "text/plain", "value": message}],
    }

    req = Request(
        "https://api.sendgrid.com/v3/mail/send",
        data=json.dumps(payload).encode("utf-8"),
        headers={
            "Authorization": f"Bearer {settings.SENDGRID_API_KEY}",
            "Content-Type": "application/json",
        },
        method="POST",
    )

    try:
        with urlopen(req, timeout=15) as response:
            return 1 if response.status == 202 else 0
    except Exception as exc:
        logger.error(
            "SendGrid email failed: type=%s status=%s",
            type(exc).__name__,
            getattr(exc, "code", None),
        )
        if not fail_silently:
            raise
        return 0


def blacklist_user_tokens(user):
    outstanding_tokens = OutstandingToken.objects.filter(user=user)

    for token_obj in outstanding_tokens:
        BlacklistedToken.objects.get_or_create(token=token_obj)


class CustomerRegistrationView(generics.CreateAPIView):
    serializer_class = CustomerRegistrationSerializer
    permission_classes = [AllowAny]
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "account_registration"

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        try:
            with transaction.atomic():
                user = serializer.save(is_active=False)

                record = (
                    EmailVerificationOTP.objects
                    .select_for_update()
                    .filter(user=user)
                    .first()
                )

                now = timezone.now()

                if record:
                    elapsed = (
                        now - record.created_at
                    ).total_seconds()

                    if elapsed < OTP_RESEND_SECONDS:
                        remaining = max(
                            1,
                            int(OTP_RESEND_SECONDS - elapsed) + 1,
                        )

                        return Response(
                            {
                                "message": (
                                    "Verification is pending. "
                                    "Use the OTP already sent to your email."
                                ),
                                "email": user.email,
                                "retry_after": remaining,
                            },
                            status=status.HTTP_200_OK,
                        )

                otp = f"{secrets.randbelow(1000000):06d}"

                if record is None:
                    record = EmailVerificationOTP(user=user)

                record.otp_hash = make_password(otp)
                record.expires_at = now + timedelta(minutes=10)
                record.attempts = 0
                record.save()

                EmailVerificationOTP.objects.filter(
                    pk=record.pk
                ).update(created_at=now)

                send_mail(
                    subject="Verify your Smart Kitchen Appliances email",
                    message=(
                        f"Hi {user.first_name},\n\n"
                        f"Your email verification OTP is: {otp}\n\n"
                        "This OTP expires in 10 minutes.\n"
                        "Do not share this OTP with anyone.\n\n"
                        "Smart Kitchen Appliances Team"
                    ),
                    from_email=None,
                    recipient_list=[user.email],
                    fail_silently=False,
                )

        except serializers.ValidationError:
            raise

        except Exception:
            logger.exception("Registration failed")
            return Response(
                {
                    "error": (
                        "Unable to complete registration. "
                        "Please try again."
                    )
                },
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )

        return Response(
            {
                "message": "Check your email for the verification OTP.",
                "email": user.email,
                "retry_after": OTP_RESEND_SECONDS,
            },
            status=status.HTTP_201_CREATED,
        )


class VerifyEmailOTPSerializer(serializers.Serializer):
    email = serializers.EmailField()
    otp = serializers.RegexField(r"^[0-9]{6}$")


class VerifyEmailOTPView(generics.GenericAPIView):
    serializer_class = VerifyEmailOTPSerializer
    permission_classes = [AllowAny]
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "account_login"

    def post(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        email = serializer.validated_data["email"].strip().lower()
        otp = serializer.validated_data["otp"]

        with transaction.atomic():
            user = User.objects.select_for_update().filter(
                email__iexact=email,
                is_active=False,
            ).first()

            if user is None:
                return Response(
                    {"error": "Invalid or expired verification request."},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            record = EmailVerificationOTP.objects.select_for_update().filter(
                user=user
            ).first()

            if (
                record is None
                or record.expires_at <= timezone.now()
                or record.attempts >= 5
            ):
                return Response(
                    {"error": "OTP expired or unavailable."},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            if not check_password(otp, record.otp_hash):
                record.attempts += 1
                record.save(update_fields=["attempts"])
                return Response(
                    {"error": "Invalid OTP."},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            user.is_active = True
            user.save(update_fields=["is_active"])
            record.delete()

        return Response(
            {"message": "Email verified successfully. You can now log in."},
            status=status.HTTP_200_OK,
        )


class ResendEmailOTPSerializer(serializers.Serializer):
    email = serializers.EmailField()


class ResendEmailOTPView(generics.GenericAPIView):
    serializer_class = ResendEmailOTPSerializer
    permission_classes = [AllowAny]
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "account_otp_resend"

    def post(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        email = serializer.validated_data["email"].strip().lower()

        with transaction.atomic():
            user = User.objects.select_for_update().filter(
                email__iexact=email,
                is_active=False,
            ).first()

            if user:
                record = EmailVerificationOTP.objects.select_for_update().filter(
                    user=user
                ).first()

                now = timezone.now()

                if record:
                    elapsed = (now - record.created_at).total_seconds()
                    if elapsed < OTP_RESEND_SECONDS:
                        remaining = max(1, int(OTP_RESEND_SECONDS - elapsed) + 1)
                        return Response(
                            {
                                "error": "Please wait before resending.",
                                "retry_after": remaining,
                            },
                            status=status.HTTP_429_TOO_MANY_REQUESTS,
                            headers={"Retry-After": str(remaining)},
                        )

                otp = f"{secrets.randbelow(1000000):06d}"

                if record is None:
                    record = EmailVerificationOTP(user=user)

                record.otp_hash = make_password(otp)
                record.expires_at = now + timedelta(minutes=10)
                record.attempts = 0
                record.save()

                EmailVerificationOTP.objects.filter(pk=record.pk).update(
                    created_at=now
                )

                try:
                    send_mail(
                        subject="Your new email verification OTP",
                        message=(
                            f"Hi {user.first_name},\n\n"
                            f"Your new verification OTP is: {otp}\n\n"
                            "This OTP expires in 10 minutes.\n"
                            "Do not share it with anyone.\n\n"
                            "Smart Kitchen Appliances Team"
                        ),
                        from_email=None,
                        recipient_list=[user.email],
                        fail_silently=False,
                    )
                except Exception:
                    transaction.set_rollback(True)
                    return Response(
                        {"error": "Unable to send OTP. Please try again."},
                        status=status.HTTP_503_SERVICE_UNAVAILABLE,
                    )

        return Response(
            {
                "message": "Check your email for the latest verification code.",
                "retry_after": OTP_RESEND_SECONDS,
            },
            status=status.HTTP_200_OK,
        )


class EmailLoginView(TokenViewBase):
    serializer_class = EmailTokenObtainPairSerializer
    permission_classes = [AllowAny]
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "account_login"


class GoogleLoginView(generics.GenericAPIView):
    serializer_class = GoogleLoginSerializer
    permission_classes = [AllowAny]
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "account_google_login"

    def post(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        return Response(serializer.validated_data, status=status.HTTP_200_OK)


class CustomerProfileView(generics.RetrieveUpdateAPIView):
    serializer_class = CustomerProfileSerializer
    permission_classes = [IsAuthenticated]

    def get_object(self):
        profile, created = CustomerProfile.objects.get_or_create(
            user=self.request.user
        )
        return profile


class ChangePasswordView(generics.GenericAPIView):
    serializer_class = ChangePasswordSerializer
    permission_classes = [IsAuthenticated]
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "password_change"

    def post(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        request.user.set_password(serializer.validated_data["new_password"])
        request.user.save(update_fields=["password"])
        blacklist_user_tokens(request.user)

        return Response(
            {
                "message": (
                    "Password changed successfully. Please log in again."
                )
            },
            status=status.HTTP_200_OK,
        )


class ForgotPasswordView(generics.GenericAPIView):
    serializer_class = ForgotPasswordSerializer
    permission_classes = [AllowAny]
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "password_reset"

    def post(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        email = serializer.validated_data["email"]

        email_hash = hashlib.sha256(
            email.encode("utf-8")
        ).hexdigest()

        cache_key = f"password_reset:{email_hash}"

        if not password_reset_cache.add(
            cache_key,
            True,
            timeout=PASSWORD_RESET_SECONDS,
        ):
            return Response(
                {
                    "error": "Please wait before requesting another link.",
                    "retry_after": PASSWORD_RESET_SECONDS,
                },
                status=status.HTTP_429_TOO_MANY_REQUESTS,
                headers={"Retry-After": str(PASSWORD_RESET_SECONDS)},
            )

        user = User.objects.filter(
            email__iexact=email,
            is_active=True,
        ).first()

        if user:
            uid = urlsafe_base64_encode(force_bytes(user.pk))
            token = default_token_generator.make_token(user)
            frontend_url = settings.FRONTEND_BASE_URL.rstrip("/")
            reset_url = f"{frontend_url}/reset-password/{uid}/{token}/"

            send_mail(
                subject="Reset Your Smart Kitchen Account Password",
                message=(
                    f"Hello {user.first_name},\n\n"
                    "Use the link below to reset your password:\n\n"
                    f"{reset_url}\n\n"
                    "If you did not request this, ignore this email.\n\n"
                    "Smart Kitchen Appliances Team"
                ),
                from_email=None,
                recipient_list=[user.email],
                fail_silently=True,
            )

        return Response(
            {
                "message": (
                    "If an account exists with this email, "
                    "a password reset link has been sent."
                ),
                "retry_after": PASSWORD_RESET_SECONDS,
            },
            status=status.HTTP_200_OK,
        )


class ResetPasswordView(generics.GenericAPIView):
    serializer_class = ResetPasswordSerializer
    permission_classes = [AllowAny]
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "password_reset"

    def post(self, request, uidb64, token, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        try:
            uid = urlsafe_base64_decode(uidb64).decode()
            user = User.objects.get(pk=uid, is_active=True)
        except (
            TypeError,
            ValueError,
            OverflowError,
            User.DoesNotExist,
        ):
            return Response(
                {"error": "Invalid or expired reset link."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if not default_token_generator.check_token(user, token):
            return Response(
                {"error": "Invalid or expired reset link."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        user.set_password(serializer.validated_data["new_password"])
        user.save(update_fields=["password"])
        blacklist_user_tokens(user)

        return Response(
            {
                "message": (
                    "Password reset successfully. You can now log in."
                )
            },
            status=status.HTTP_200_OK,
        )