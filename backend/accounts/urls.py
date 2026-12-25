from django.urls import path

from rest_framework_simplejwt.views import (
    TokenRefreshView,
    TokenBlacklistView,
)

from .views import (
    CustomerRegistrationView,
    CustomerProfileView,
    EmailLoginView,
    GoogleLoginView,
    ForgotPasswordView,
    ResetPasswordView,
    ChangePasswordView,
    VerifyEmailOTPView,
    ResendEmailOTPView,
)

urlpatterns = [
    path(
        "register/",
        CustomerRegistrationView.as_view(),
        name="customer-register",
    ),
    path(
        "verify-email/",
        VerifyEmailOTPView.as_view(),
        name="verify-email",
    ),
    path(
        "login/",
        EmailLoginView.as_view(),
        name="customer-login",
    ),
    path(
        "google/",
        GoogleLoginView.as_view(),
        name="google-login",
    ),
    path(
        "token/refresh/",
        TokenRefreshView.as_view(),
        name="token-refresh",
    ),
    path(
        "logout/",
        TokenBlacklistView.as_view(),
        name="customer-logout",
    ),
    path(
        "profile/",
        CustomerProfileView.as_view(),
        name="customer-profile",
    ),
    path(
        "forgot-password/",
        ForgotPasswordView.as_view(),
        name="forgot-password",
    ),
    path(
        "reset-password/<uidb64>/<token>/",
        ResetPasswordView.as_view(),
        name="reset-password",
    ),
    path(
        "change-password/",
        ChangePasswordView.as_view(),
        name="change-password",
    ),
    path(
        "resend-otp/",
        ResendEmailOTPView.as_view(),
        name="resend-otp",
    ),
]