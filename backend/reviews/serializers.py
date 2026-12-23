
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
            "status",
            "created_at",
        ]

        extra_kwargs = {
            "reviewer_email": {
                "write_only": True
            }
        }

        validators = []

    def validate(self, attrs):
        product = attrs.get("product")
        reviewer_email = attrs.get("reviewer_email")

        if ProductReview.objects.filter(
            product=product,
            reviewer_email=reviewer_email,
        ).exists():
            raise serializers.ValidationError(
                "You have already submitted a review for this product."
            )

        return attrs

    def validate_reviewer_email(self, value):
        return value.strip().lower()

    def validate_reviewer_name(self, value):
        value = value.strip()

        if not value:
            raise serializers.ValidationError(
                "Reviewer name cannot be empty."
            )

        return value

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


class ProductReviewPublicSerializer(serializers.ModelSerializer):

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
            "reviewer_name",
            "rating",
            "title",
            "review",
            "created_at",
        ]
