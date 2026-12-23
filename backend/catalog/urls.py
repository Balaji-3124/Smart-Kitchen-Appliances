
from django.urls import path

from .views import (
    CategoryListView,
    BrandListView,
    ProductListView,
    TrendingProductListView,
    FeaturedProductListView,
    ProductDetailView,
)

urlpatterns = [
    path("categories/", CategoryListView.as_view(), name="category-list"),
    path("brands/", BrandListView.as_view(), name="brand-list"),
    path("products/", ProductListView.as_view(), name="product-list"),
    path("products/trending/", TrendingProductListView.as_view(), name="trending-products"),
    path("products/featured/", FeaturedProductListView.as_view(), name="featured-products"),
    path("products/<slug:slug>/", ProductDetailView.as_view(), name="product-detail"),
]
