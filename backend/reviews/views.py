
from rest_framework import generics
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.throttling import UserRateThrottle

from .models import ProductReview
from .serializers import (
    ProductReviewCreateSerializer,
    ProductReviewPublicSerializer,
)


class ProductReviewThrottle(UserRateThrottle):
    scope = "product_review"


class ProductReviewCreateView(generics.CreateAPIView):

    queryset = ProductReview.objects.all()

    serializer_class = ProductReviewCreateSerializer

    permission_classes = [IsAuthenticated]

    throttle_classes = [ProductReviewThrottle]


class ProductReviewListView(generics.ListAPIView):

    serializer_class = ProductReviewPublicSerializer

    permission_classes = [AllowAny]

    def get_queryset(self):

        return ProductReview.objects.filter(
            product_id=self.kwargs["product_id"],
            status="approved"
        ).select_related(
            "product",
            "user",
            "user__customer_profile",
        )
