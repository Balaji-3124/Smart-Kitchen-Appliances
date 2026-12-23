
from django.urls import path

from .views import (
    BlogCategoryListView,
    BlogListView,
    FeaturedBlogListView,
    BlogDetailView,
    BuyingGuideListView,
    BuyingGuideDetailView,
    StaticPageDetailView,
)

from .views import (
    BlogCategoryListView,
    BlogListView,
    FeaturedBlogListView,
    BlogDetailView,
    BuyingGuideListView,
    BuyingGuideDetailView,
    StaticPageDetailView,
    FAQListView,
)

urlpatterns = [
    # Blog Categories
    path(
        "blog-categories/",
        BlogCategoryListView.as_view(),
        name="blog-category-list",
    ),

    # Blogs
    path(
        "blogs/",
        BlogListView.as_view(),
        name="blog-list",
    ),
    path(
        "blogs/featured/",
        FeaturedBlogListView.as_view(),
        name="featured-blogs",
    ),
    path(
        "blogs/<slug:slug>/",
        BlogDetailView.as_view(),
        name="blog-detail",
    ),

    # Buying Guides
    path(
        "buying-guides/",
        BuyingGuideListView.as_view(),
        name="buying-guide-list",
    ),
    path(
        "buying-guides/<slug:slug>/",
        BuyingGuideDetailView.as_view(),
        name="buying-guide-detail",
    ),

    # Static Pages
    path(
        "pages/<slug:slug>/",
        StaticPageDetailView.as_view(),
        name="static-page-detail",
    ),
        # FAQs
    path(
        "faqs/",
        FAQListView.as_view(),
        name="faq-list",
    ),
]
