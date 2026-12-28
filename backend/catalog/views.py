import hashlib
import uuid
from datetime import timedelta

from django.db import IntegrityError, transaction
from django.db.models import (
    Avg, Count, ExpressionWrapper, F, FloatField, IntegerField,
    OuterRef, Q, Subquery, Sum, Value,
)
from django.db.models.functions import Coalesce
from django.utils import timezone

from rest_framework import filters, generics, status
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.throttling import AnonRateThrottle
from django_filters.rest_framework import DjangoFilterBackend

from .models import (
    Brand, Category, Product, ProductDailyMetric, ProductEvent,
)
from .serializers import CategorySerializer, BrandSerializer, ProductSerializer


def product_queryset():
    today = timezone.localdate()
    cutoff = today - timedelta(days=29)

    daily = ProductDailyMetric.objects.filter(
        product_id=OuterRef("pk"),
        date__gte=cutoff,
        date__lte=today,
    ).order_by().values("product_id").annotate(
        total_views=Sum("views"),
        total_clicks=Sum("affiliate_clicks"),
    )

    return Product.objects.filter(
        status=Product.Status.PUBLISHED,
        category__is_active=True,
        brand__is_active=True,
    ).select_related(
        "category", "brand"
    ).prefetch_related(
        "gallery"
    ).annotate(
        average_rating=Avg(
            "reviews__rating",
            filter=Q(reviews__status="approved"),
        ),
        review_count=Count(
            "reviews",
            filter=Q(reviews__status="approved"),
            distinct=True,
        ),
        views_30d=Coalesce(
            Subquery(daily.values("total_views")[:1], output_field=IntegerField()),
            Value(0),
        ),
        clicks_30d=Coalesce(
            Subquery(daily.values("total_clicks")[:1], output_field=IntegerField()),
            Value(0),
        ),
    ).annotate(
        popularity_score=ExpressionWrapper(
            F("views_30d") * Value(0.4)
            + F("clicks_30d") * Value(0.6),
            output_field=FloatField(),
        )
    )


class CategoryListView(generics.ListAPIView):
    serializer_class = CategorySerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        return Category.objects.filter(is_active=True).order_by(
            "display_order", "name"
        )


class BrandListView(generics.ListAPIView):
    serializer_class = BrandSerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        return Brand.objects.filter(is_active=True).order_by("name")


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
        "is_featured": ["exact"],
        "is_best_seller": ["exact"],
        "is_on_offer": ["exact"],
    }
    search_fields = [
        "name", "short_description", "description",
        "brand__name", "category__name",
    ]
    ordering_fields = [
        "name", "created_at", "view_count", "click_count",
    ]
    ordering = ["-created_at"]

    def get_queryset(self):
        return product_queryset()


class FeaturedProductListView(ProductListView):
    def get_queryset(self):
        return super().get_queryset().filter(is_featured=True)


class BestSellerProductListView(ProductListView):
    def get_queryset(self):
        return super().get_queryset().filter(is_best_seller=True)


class OfferProductListView(ProductListView):
    def get_queryset(self):
        return super().get_queryset().filter(is_on_offer=True)


class MostViewedProductListView(ProductListView):
    def get_queryset(self):
        return super().get_queryset().order_by("-views_30d", "-created_at")


class PopularProductListView(ProductListView):
    def get_queryset(self):
        return super().get_queryset().filter(
            Q(views_30d__gt=0) | Q(clicks_30d__gt=0)
        ).order_by("-popularity_score", "-created_at")


class ProductDetailView(generics.RetrieveAPIView):
    serializer_class = ProductSerializer
    permission_classes = [AllowAny]
    lookup_field = "slug"

    def get_queryset(self):
        return product_queryset()


class ProductEventThrottle(AnonRateThrottle):
    # Uses REST_FRAMEWORK["DEFAULT_THROTTLE_RATES"]["anon"] if configured.
    scope = "anon"


class ProductTrackingView(APIView):
    """
    POST /products/<slug>/track-view/
    POST /products/<slug>/track-click/

    Frontend sends a per-browser UUID as visitor_id. Only its SHA-256 hash
    is stored. A visitor can generate this UUID once and reuse it.
    """
    permission_classes = [AllowAny]
    throttle_classes = [ProductEventThrottle]

    event_type = None

    def post(self, request, slug):
        product = product_queryset().filter(slug=slug).first()
        if product is None:
            return Response(
                {"detail": "Product not found."},
                status=status.HTTP_404_NOT_FOUND,
            )

        visitor_id = request.data.get("visitor_id")
        try:
            parsed_id = uuid.UUID(str(visitor_id))
        except (ValueError, TypeError, AttributeError):
            return Response(
                {"detail": "A valid visitor_id UUID is required."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        visitor_hash = hashlib.sha256(
            str(parsed_id).encode("utf-8")
        ).hexdigest()
        event_date = timezone.localdate()

        try:
            with transaction.atomic():
                event, created = ProductEvent.objects.get_or_create(
                    product=product,
                    event_type=self.event_type,
                    visitor_hash=visitor_hash,
                    event_date=event_date,
                )

                if created:
                    metric, _ = ProductDailyMetric.objects.get_or_create(
                        product=product,
                        date=event_date,
                    )

                    if self.event_type == ProductEvent.EventType.VIEW:
                        ProductDailyMetric.objects.filter(pk=metric.pk).update(
                            views=F("views") + 1
                        )
                        Product.objects.filter(pk=product.pk).update(
                            view_count=F("view_count") + 1
                        )
                    else:
                        ProductDailyMetric.objects.filter(pk=metric.pk).update(
                            affiliate_clicks=F("affiliate_clicks") + 1
                        )
                        Product.objects.filter(pk=product.pk).update(
                            click_count=F("click_count") + 1
                        )
        except IntegrityError:
            # A concurrent duplicate event has already been recorded.
            created = False

        payload = {"tracked": bool(created)}
        if self.event_type == ProductEvent.EventType.CLICK:
            if not product.affiliate_url:
                return Response(
                    {"detail": "Affiliate destination is not configured."},
                    status=status.HTTP_409_CONFLICT,
                )
            payload["affiliate_url"] = product.affiliate_url

        return Response(payload, status=status.HTTP_200_OK)


class ProductViewTrackingView(ProductTrackingView):
    event_type = ProductEvent.EventType.VIEW


class ProductClickTrackingView(ProductTrackingView):
    event_type = ProductEvent.EventType.CLICK
