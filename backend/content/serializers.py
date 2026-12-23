
from rest_framework import serializers

from .models import (
    BlogCategory,
    BlogPost,
    BuyingGuide,
    StaticPage,
)
from .models import (
    BlogCategory,
    BlogPost,
    BuyingGuide,
    StaticPage,
    FAQ,
)

class BlogCategorySerializer(serializers.ModelSerializer):

    class Meta:
        model = BlogCategory
        fields = [
            "id",
            "name",
            "slug",
            "description",
        ]


class BlogPostSerializer(serializers.ModelSerializer):

    category_name = serializers.CharField(
        source="category.name",
        read_only=True,
    )

    category_slug = serializers.CharField(
        source="category.slug",
        read_only=True,
    )

    featured_image = serializers.ImageField(read_only=True)

    class Meta:
        model = BlogPost
        fields = [
            "id",
            "title",
            "slug",
            "category",
            "category_name",
            "category_slug",
            "excerpt",
            "content",
            "featured_image",
            "author",
            "read_time",
            "is_featured",
            "status",
            "published_at",
            "seo_title",
            "seo_description",
            "created_at",
            "updated_at",
        ]


class BuyingGuideSerializer(serializers.ModelSerializer):

    featured_image = serializers.ImageField(read_only=True)

    class Meta:
        model = BuyingGuide
        fields = [
            "id",
            "title",
            "slug",
            "description",
            "content",
            "featured_image",
            "status",
            "published_at",
            "seo_title",
            "seo_description",
            "created_at",
            "updated_at",
        ]


class StaticPageSerializer(serializers.ModelSerializer):

    class Meta:
        model = StaticPage
        fields = [
            "id",
            "title",
            "slug",
            "content",
            "status",
            "seo_title",
            "seo_description",
            "created_at",
            "updated_at",
        ]


class FAQSerializer(serializers.ModelSerializer):

    class Meta:
        model = FAQ

        fields = [
            "id",
            "question",
            "answer",
            "category",
            "display_order",
            "created_at",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "created_at",
            "updated_at",
        ]
