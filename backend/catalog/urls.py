from django.urls import path

from .views import (
    BestSellerProductListView,
    BrandListView,
    CategoryListView,
    FeaturedProductListView,
    MostViewedProductListView,
    OfferProductListView,
    PopularProductListView,
    ProductClickTrackingView,
    ProductDetailView,
    ProductListView,
    ProductViewTrackingView,
)

urlpatterns = [
    path("categories/", CategoryListView.as_view(), name="category-list"),
    path("brands/", BrandListView.as_view(), name="brand-list"),
    path("products/", ProductListView.as_view(), name="product-list"),
    path("products/featured/", FeaturedProductListView.as_view(), name="featured-products"),
    path("products/popular/", PopularProductListView.as_view(), name="popular-products"),
    path("products/best-sellers/", BestSellerProductListView.as_view(), name="best-seller-products"),
    path("products/offers/", OfferProductListView.as_view(), name="offer-products"),
    path("products/most-viewed/", MostViewedProductListView.as_view(), name="most-viewed-products"),
    path("products/<slug:slug>/track-view/", ProductViewTrackingView.as_view(), name="product-track-view"),
    path("products/<slug:slug>/track-click/", ProductClickTrackingView.as_view(), name="product-track-click"),
    path("products/<slug:slug>/", ProductDetailView.as_view(), name="product-detail"),
]
