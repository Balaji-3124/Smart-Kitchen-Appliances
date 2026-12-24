from rest_framework import generics, filters
from rest_framework.exceptions import ValidationError
from rest_framework.permissions import AllowAny

from .models import (
    BlogCategory,
    BlogPost,
    BuyingGuide,
    StaticPage,
    FAQ,
)

from .serializers import (
    BlogCategorySerializer,
    BlogPostSerializer,
    BuyingGuideSerializer,
    StaticPageSerializer,
    FAQSerializer,
)


class BlogCategoryListView(generics.ListAPIView):
    serializer_class = BlogCategorySerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        return BlogCategory.objects.filter(
            is_active=True
        )


class BlogListView(generics.ListAPIView):
    serializer_class = BlogPostSerializer
    permission_classes = [AllowAny]

    filter_backends = [
        filters.SearchFilter,
        filters.OrderingFilter,
    ]

    search_fields = [
        "title",
        "excerpt",
        "content",
        "category__name",
        "author",
    ]

    ordering_fields = [
        "published_at",
        "created_at",
        "title",
    ]

    ordering = ["-published_at"]

    def get_queryset(self):
        queryset = BlogPost.objects.filter(
            status="published",
            category__is_active=True,
        ).select_related(
            "category"
        )

        is_featured = self.request.query_params.get(
            "is_featured"
        )

        if is_featured is not None:
            value = is_featured.strip().lower()

            if value not in ("true", "false"):
                raise ValidationError({
                    "is_featured": "Use true or false."
                })

            queryset = queryset.filter(
                is_featured=(value == "true")
            )

        return queryset


class FeaturedBlogListView(BlogListView):

    def get_queryset(self):
        return super().get_queryset().filter(
            is_featured=True
        )


class BlogDetailView(generics.RetrieveAPIView):
    serializer_class = BlogPostSerializer
    permission_classes = [AllowAny]
    lookup_field = "slug"

    def get_queryset(self):
        return BlogPost.objects.filter(
            status="published",
            category__is_active=True,
        ).select_related(
            "category"
        )


class BuyingGuideListView(generics.ListAPIView):
    serializer_class = BuyingGuideSerializer
    permission_classes = [AllowAny]

    filter_backends = [
        filters.SearchFilter,
        filters.OrderingFilter,
    ]

    search_fields = [
        "title",
        "description",
        "content",
    ]

    ordering_fields = [
        "published_at",
        "created_at",
        "title",
    ]

    ordering = ["-published_at"]

    def get_queryset(self):
        return BuyingGuide.objects.filter(
            status="published"
        )


class BuyingGuideDetailView(generics.RetrieveAPIView):
    serializer_class = BuyingGuideSerializer
    permission_classes = [AllowAny]
    lookup_field = "slug"

    def get_queryset(self):
        return BuyingGuide.objects.filter(
            status="published"
        )


class StaticPageDetailView(generics.RetrieveAPIView):
    serializer_class = StaticPageSerializer
    permission_classes = [AllowAny]
    lookup_field = "slug"

    def get_queryset(self):
        return StaticPage.objects.filter(
            status="published"
        )


class FAQListView(generics.ListAPIView):
    serializer_class = FAQSerializer
    permission_classes = [AllowAny]

    filter_backends = [
        filters.SearchFilter,
        filters.OrderingFilter,
    ]

    search_fields = [
        "question",
        "answer",
        "category",
    ]

    ordering_fields = [
        "display_order",
        "created_at",
    ]

    ordering = [
        "display_order",
        "created_at",
    ]

    def get_queryset(self):
        return FAQ.objects.filter(
            is_active=True
        )
        