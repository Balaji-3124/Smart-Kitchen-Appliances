
from django.conf import settings

from rest_framework import serializers

from .models import ProductReview


class ProductReviewCreateSerializer(serializers.ModelSerializer):

    product_name = serializers.CharField(
        source="product.name",
        read_only=True
    )

    class Meta:
        model = ProductReview

        fields = [
            "id",
            "product",
            "product_name",
            "user",
            "reviewer_name",
            "reviewer_email",
            "rating",
            "title",
            "review",
            "status",
            "created_at",
        ]

        read_only_fields = [
            "id",
            "product_name",
            "user",
            "reviewer_name",
            "reviewer_email",
            "status",
            "created_at",
        ]

    def validate_title(self, value):
        value = value.strip()

        if not value:
            raise serializers.ValidationError(
                "Review title cannot be empty."
            )

        return value

    def validate_review(self, value):
        value = value.strip()

        if not value:
            raise serializers.ValidationError(
                "Review cannot be empty."
            )

        return value

    def validate(self, attrs):
        request = self.context["request"]
        product = attrs.get("product")

        if ProductReview.objects.filter(
            product=product,
            user=request.user,
        ).exists():
            raise serializers.ValidationError(
                "You have already submitted a review for this product."
            )

        return attrs

    def create(self, validated_data):
        user = self.context["request"].user

        full_name = (
            f"{user.first_name} {user.last_name}"
        ).strip()

        reviewer_name = full_name or user.username

        return ProductReview.objects.create(
            **validated_data,
            user=user,
            reviewer_name=reviewer_name,
            reviewer_email=user.email,
        )


class ProductReviewPublicSerializer(serializers.ModelSerializer):

    product_name = serializers.CharField(
        source="product.name",
        read_only=True
    )

    reviewer_profile_picture = serializers.SerializerMethodField()

    class Meta:
        model = ProductReview

        fields = [
            "id",
            "product",
            "product_name",
            "reviewer_name",
            "reviewer_profile_picture",
            "rating",
            "title",
            "review",
            "created_at",
        ]

    def get_reviewer_profile_picture(self, obj):

        if obj.user:
            try:
                profile = obj.user.customer_profile

                if profile.profile_picture:
                    return profile.profile_picture.url

            except obj.user.customer_profile.RelatedObjectDoesNotExist:
                pass

        return settings.DEFAULT_AVATAR_URL or None
