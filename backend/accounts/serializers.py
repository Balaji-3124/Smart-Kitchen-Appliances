from django.contrib.auth import get_user_model, password_validation
from django.conf import settings
from django.core.exceptions import ValidationError as DjangoValidationError
from django.db import transaction

from rest_framework import serializers
from rest_framework.exceptions import AuthenticationFailed
from rest_framework_simplejwt.tokens import RefreshToken

from google.oauth2 import id_token
from google.auth.transport import requests as google_requests

from .models import CustomerProfile
from newsletter.models import NewsletterSubscriber


User = get_user_model()


class CustomerRegistrationSerializer(serializers.ModelSerializer):

    full_name = serializers.CharField(
        max_length=150,
        write_only=True,
    )

    email = serializers.EmailField()

    password = serializers.CharField(
        write_only=True,
        min_length=8,
        trim_whitespace=False,
        style={"input_type": "password"},
    )

    confirm_password = serializers.CharField(
        write_only=True,
        trim_whitespace=False,
        style={"input_type": "password"},
    )

    subscribe_newsletter = serializers.BooleanField(
        required=False,
        default=False,
        write_only=True,
    )

    class Meta:
        model = User
        fields = [
            "id",
            "full_name",
            "email",
            "password",
            "confirm_password",
            "subscribe_newsletter",
        ]
        read_only_fields = ["id"]

    def validate_full_name(self, value):
        value = value.strip()

        if not value:
            raise serializers.ValidationError(
                "Full name cannot be empty."
            )

        return value

    def validate_email(self, value):
        return value.strip().lower()

    def validate(self, attrs):
        if attrs["password"] != attrs["confirm_password"]:
            raise serializers.ValidationError({
                "confirm_password": "Passwords do not match."
            })

        try:
            password_validation.validate_password(
                attrs["password"]
            )
        except DjangoValidationError as error:
            raise serializers.ValidationError({
                "password": list(error.messages)
            })

        existing_user = User.objects.filter(
            email__iexact=attrs["email"]
        ).first()

        if existing_user is not None:
            if existing_user.is_active:
                raise serializers.ValidationError({
                    "email": (
                        "An account with this email already exists. "
                        "Please log in."
                    )
                })

            if not existing_user.check_password(attrs["password"]):
                raise serializers.ValidationError({
                    "password": (
                        "Use the password from your pending "
                        "registration to continue verification."
                    )
                })

            self.pending_user_id = existing_user.pk

        return attrs

    @transaction.atomic
    def create(self, validated_data):
        validated_data.pop("confirm_password")

        subscribe_newsletter = validated_data.pop(
            "subscribe_newsletter",
            False,
        )

        password = validated_data.pop("password")
        full_name = validated_data.pop("full_name")
        email = validated_data.pop("email")

        pending_user_id = getattr(
            self, "pending_user_id", None
        )

        if pending_user_id is not None:
            user = User.objects.select_for_update().get(
                pk=pending_user_id
            )

            if user.is_active or not user.check_password(password):
                raise serializers.ValidationError({
                    "email": "Please log in or try again."
                })

            return user

        name_parts = full_name.split(maxsplit=1)
        first_name = name_parts[0]
        last_name = name_parts[1] if len(name_parts) > 1 else ""

        base_username = email.split("@")[0][:140]
        username = base_username
        counter = 1

        while User.objects.filter(username=username).exists():
            suffix = str(counter)
            username = (
                f"{base_username[:150 - len(suffix)]}{suffix}"
            )
            counter += 1

        user = User.objects.create_user(
            username=username,
            email=email,
            first_name=first_name,
            last_name=last_name,
            password=password,
            is_active=False,
        )

        CustomerProfile.objects.create(user=user)

        if subscribe_newsletter:
            subscriber, created = (
                NewsletterSubscriber.objects.get_or_create(
                    email=email,
                    defaults={"is_active": True},
                )
            )

            if not created and not subscriber.is_active:
                subscriber.is_active = True
                subscriber.save(
                    update_fields=["is_active", "updated_at"]
                )

        return user

        
class GoogleLoginSerializer(serializers.Serializer):

    credential = serializers.CharField()

    subscribe_newsletter = serializers.BooleanField(
        required=False,
        default=False,
    )

    @transaction.atomic
    def validate(self, attrs):

        if not settings.GOOGLE_CLIENT_ID:
            raise serializers.ValidationError(
                "Google login is not configured."
            )

        try:
            google_data = id_token.verify_oauth2_token(
                attrs["credential"],
                google_requests.Request(),
                settings.GOOGLE_CLIENT_ID,
            )
        except ValueError:
            raise serializers.ValidationError({
                "credential": "Invalid Google token."
            })

        if not google_data.get("email_verified"):
            raise serializers.ValidationError({
                "credential": "Google email is not verified."
            })

        email = google_data.get("email", "").strip().lower()

        if not email:
            raise serializers.ValidationError({
                "credential": "Google account email is missing."
            })

        user = User.objects.filter(
            email__iexact=email
        ).first()

        if user is None:

            full_name = google_data.get("name", "").strip()
            first_name = google_data.get("given_name", "").strip()
            last_name = google_data.get("family_name", "").strip()

            if not first_name and full_name:
                name_parts = full_name.split(maxsplit=1)
                first_name = name_parts[0]
                last_name = (
                    name_parts[1]
                    if len(name_parts) > 1
                    else ""
                )

            base_username = email.split("@")[0][:140]
            username = base_username
            counter = 1

            while User.objects.filter(username=username).exists():
                suffix = str(counter)
                username = (
                    f"{base_username[:150 - len(suffix)]}{suffix}"
                )
                counter += 1

            user = User.objects.create_user(
                username=username,
                email=email,
                first_name=first_name,
                last_name=last_name,
            )

            user.set_unusable_password()
            user.save(update_fields=["password"])

        if not user.is_active:
            raise AuthenticationFailed(
                "This account is inactive."
            )

        CustomerProfile.objects.get_or_create(
            user=user
        )

        subscribe_newsletter = attrs.get(
            "subscribe_newsletter",
            False,
        )

        if subscribe_newsletter:

            subscriber, created = NewsletterSubscriber.objects.get_or_create(
                email=email,
                defaults={"is_active": True},
            )

            if not created and not subscriber.is_active:
                subscriber.is_active = True
                subscriber.save(
                    update_fields=["is_active", "updated_at"]
                )

        refresh = RefreshToken.for_user(user)

        return {
            "refresh": str(refresh),
            "access": str(refresh.access_token),
        }

class CustomerProfileSerializer(serializers.ModelSerializer):
    email = serializers.EmailField(source="user.email", read_only=True)
    full_name = serializers.SerializerMethodField()

    first_name = serializers.CharField(
        source="user.first_name",
        max_length=150,
        required=False,
    )
    last_name = serializers.CharField(
        source="user.last_name",
        max_length=150,
        required=False,
        allow_blank=True,
    )
    profile_picture = serializers.ImageField(
        required=False,
        allow_null=True,
    )
    remove_profile_picture = serializers.BooleanField(
        write_only=True,
        required=False,
        default=False,
    )

    class Meta:
        model = CustomerProfile
        fields = [
            "email",
            "full_name",
            "first_name",
            "last_name",
            "profile_picture",
            "remove_profile_picture",
            "phone",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["created_at", "updated_at"]

    def get_full_name(self, instance):
        return instance.user.get_full_name().strip()

    def validate_name(self, value):
        value = value.strip()
        if any(not (char.isalpha() or char == " ") for char in value):
            raise serializers.ValidationError(
                "Use letters and spaces only."
            )
        return value

    def validate_first_name(self, value):
        return self.validate_name(value)

    def validate_last_name(self, value):
        return self.validate_name(value)

    def validate_phone(self, value):
        value = value.strip()
        if value and not (value.isascii() and value.isdigit()):
            raise serializers.ValidationError("Use digits only.")
        return value

    def validate_profile_picture(self, image):
        if image is not None and image.size > 5 * 1024 * 1024:
            raise serializers.ValidationError(
                "Profile picture must be 5 MB or smaller."
            )
        return image

    def validate(self, attrs):
        if attrs.get("remove_profile_picture") and attrs.get("profile_picture"):
            raise serializers.ValidationError(
                "Choose either a new photo or remove photo."
            )
        return attrs

    @transaction.atomic
    def update(self, instance, validated_data):
        user_data = validated_data.pop("user", {})
        remove_photo = validated_data.pop("remove_profile_picture", False)

        if user_data:
            for field, value in user_data.items():
                setattr(instance.user, field, value)
            instance.user.save(update_fields=list(user_data))

        if remove_photo:
            validated_data["profile_picture"] = None

        instance = super().update(instance, validated_data)
        instance.refresh_from_db()
        return instance

    def to_representation(self, instance):
        representation = super().to_representation(instance)

        if not instance.profile_picture:
            representation["profile_picture"] = (
                settings.DEFAULT_AVATAR_URL or None
            )

        return representation

class EmailTokenObtainPairSerializer(serializers.Serializer):

    email = serializers.EmailField()

    password = serializers.CharField(
        write_only=True,
        style={"input_type": "password"},
    )

    def validate(self, attrs):
        email = attrs["email"].strip().lower()
        password = attrs["password"]

        user = User.objects.filter(
            email__iexact=email
        ).first()

        if user is None or not user.check_password(password):
            raise AuthenticationFailed(
                "Invalid email or password."
            )

        if not user.is_active:
            raise AuthenticationFailed(
                "This account is inactive."
            )

        refresh = RefreshToken.for_user(user)

        return {
            "refresh": str(refresh),
            "access": str(refresh.access_token),
        }


class ForgotPasswordSerializer(serializers.Serializer):

    email = serializers.EmailField()

    def validate_email(self, value):
        return value.strip().lower()


class ResetPasswordSerializer(serializers.Serializer):

    new_password = serializers.CharField(
        min_length=8,
        write_only=True,
        style={"input_type": "password"},
    )

    confirm_password = serializers.CharField(
        write_only=True,
        style={"input_type": "password"},
    )

    def validate(self, attrs):
        if attrs["new_password"] != attrs["confirm_password"]:
            raise serializers.ValidationError({
                "confirm_password": "Passwords do not match."
            })

        try:
            password_validation.validate_password(
                attrs["new_password"]
            )
        except DjangoValidationError as error:
            raise serializers.ValidationError({
                "new_password": list(error.messages)
            })

        return attrs


class ChangePasswordSerializer(serializers.Serializer):

    current_password = serializers.CharField(
        write_only=True,
        style={"input_type": "password"},
    )

    new_password = serializers.CharField(
        min_length=8,
        write_only=True,
        style={"input_type": "password"},
    )

    confirm_password = serializers.CharField(
        write_only=True,
        style={"input_type": "password"},
    )

    def validate(self, attrs):
        user = self.context["request"].user

        if not user.check_password(attrs["current_password"]):
            raise serializers.ValidationError({
                "current_password": "Current password is incorrect."
            })

        if attrs["current_password"] == attrs["new_password"]:
            raise serializers.ValidationError({
                "new_password": (
                    "New password must be different from current password."
                )
            })

        if attrs["new_password"] != attrs["confirm_password"]:
            raise serializers.ValidationError({
                "confirm_password": "Passwords do not match."
            })

        try:
            password_validation.validate_password(
                attrs["new_password"],
                user=user,
            )
        except DjangoValidationError as error:
            raise serializers.ValidationError({
                "new_password": list(error.messages)
            })

        return attrs