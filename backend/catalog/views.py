
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework import generics, filters
from rest_framework.permissions import AllowAny
from django.db.models import Avg, Count, Q

from .models import Category, Brand, Product
from .serializers import (
    CategorySerializer,
    BrandSerializer,
    ProductSerializer,
)


class CategoryListView(generics.ListAPIView):
    serializer_class = CategorySerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        return Category.objects.filter(
            is_active=True
        ).order_by("display_order", "name")


class BrandListView(generics.ListAPIView):
    serializer_class = BrandSerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        return Brand.objects.filter(
            is_active=True
        ).order_by("name")


class ProductListView(generics.ListAPIView):
    serializer_class = ProductSerializer
    permission_classes = [AllowAny]

    filter_backends = [
        DjangoFilterBackend,
        filters.SearchFilter,
        filters.OrderingFilter,
    ]

    filterset_fields = {
        "category__slug": ["exact"],
        "brand__slug": ["exact"],
        "price": ["gte", "lte"],
        "is_featured": ["exact"],
        "is_trending": ["exact"],
    }

    search_fields = [
        "name",
        "short_description",
        "description",
        "brand__name",
        "category__name",
    ]

    ordering_fields = [
        "price",
        "name",
        "created_at",
    ]

    ordering = ["-created_at"]

    def get_queryset(self):
        return Product.objects.filter(
            status="published",
            category__is_active=True,
            brand__is_active=True,
        ).select_related(
            "category",
            "brand",
        ).prefetch_related(
            "gallery",
        ).annotate(
            average_rating=Avg(
                "reviews__rating",
                filter=Q(reviews__status="approved"),
            ),
            review_count=Count(
                "reviews",
                filter=Q(reviews__status="approved"),
            ),
        )


class TrendingProductListView(ProductListView):

    def get_queryset(self):
        return super().get_queryset().filter(
            is_trending=True
        )


class FeaturedProductListView(ProductListView):

    def get_queryset(self):
        return super().get_queryset().filter(
            is_featured=True
        )


class ProductDetailView(generics.RetrieveAPIView):
    serializer_class = ProductSerializer
    permission_classes = [AllowAny]
    lookup_field = "slug"

    def get_queryset(self):
        return Product.objects.filter(
            status="published",
            category__is_active=True,
            brand__is_active=True,
        ).select_related(
            "category",
            "brand",
        ).prefetch_related(
            "gallery",
        ).annotate(
            average_rating=Avg(
                "reviews__rating",
                filter=Q(reviews__status="approved"),
            ),
            review_count=Count(
                "reviews",
                filter=Q(reviews__status="approved"),
            ),
        )