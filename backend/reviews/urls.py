
from django.urls import path
from .views import (
    ProductReviewCreateView,
    ProductReviewListView,
)

urlpatterns = [
    path(
        "reviews/submit/",
        ProductReviewCreateView.as_view(),
        name="product-review-submit",
    ),

    path(
        "products/<int:product_id>/reviews/",
        ProductReviewListView.as_view(),
        name="product-review-list",
    ),
]
